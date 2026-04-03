# detection_module.py
"""
Body Measurement Extraction from Single Front-Facing Image
Uses MediaPipe Pose + Geometric calculations to extract body ratios.
"""

import cv2
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import numpy as np
from PIL import Image
import io
import os

class BodyMeasurementExtractor:
    def __init__(self):
        model_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'pose_landmarker_heavy.task')
        base_options = python.BaseOptions(model_asset_path=model_path)
        options = vision.PoseLandmarkerOptions(
            base_options=base_options,
            output_segmentation_masks=False)
        self.detector = vision.PoseLandmarker.create_from_options(options)
    
    def extract_landmarks(self, image_path_or_bytes):
        """
        Accepts: file path (str) or bytes from uploaded image.
        Returns: dict of body ratios or None if detection fails.
        """
        if isinstance(image_path_or_bytes, bytes):
            nparr = np.frombuffer(image_path_or_bytes, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        else:
            img = cv2.imread(image_path_or_bytes)
        
        if img is None:
            raise ValueError("Could not load image. Please upload a clear front-facing photo.")
        
        h, w = img.shape[:2]
        img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_rgb)
        
        results = self.detector.detect(mp_image)
        
        if not results.pose_landmarks:
            raise ValueError("No person detected in image. Ensure full body is visible.")
        
        lm = results.pose_landmarks[0]
        
        def get_pt(idx):
            return np.array([lm[idx].x * w, lm[idx].y * h])
        
        # MediaPipe landmark indices
        L_SHOULDER  = 11; R_SHOULDER  = 12
        L_HIP       = 23; R_HIP       = 24
        L_ANKLE     = 27; R_ANKLE     = 28
        L_KNEE      = 25; R_KNEE      = 26
        NOSE        = 0
        
        # Key points
        l_sh = get_pt(L_SHOULDER); r_sh = get_pt(R_SHOULDER)
        l_hp = get_pt(L_HIP);      r_hp = get_pt(R_HIP)
        l_an = get_pt(L_ANKLE);    r_an = get_pt(R_ANKLE)
        l_kn = get_pt(L_KNEE);     r_kn = get_pt(R_KNEE)
        nose = get_pt(NOSE)
        
        # Widths (Euclidean distance between paired points)
        shoulder_w = np.linalg.norm(l_sh - r_sh)
        hip_w      = np.linalg.norm(l_hp - r_hp)
        
        # Waist: estimated as 70% down from shoulder to hip midpoint
        sh_mid = (l_sh + r_sh) / 2
        hp_mid = (l_hp + r_hp) / 2
        waist_mid = sh_mid + 0.45 * (hp_mid - sh_mid)  # ~belly button level
        
        # Estimate waist width using pose segmentation mask width at waist level
        waist_y = int(waist_mid[1])
        waist_y = int(waist_mid[1])
        if results.segmentation_masks is not None and len(results.segmentation_masks) > 0:
            seg = results.segmentation_masks[0].numpy_view()
            mask_row = (seg[waist_y, :] > 0.5).astype(np.uint8)
            nonzero = np.where(mask_row)[0]
            waist_w = (nonzero[-1] - nonzero[0]) if len(nonzero) > 10 else shoulder_w * 0.75
        else:
            waist_w = shoulder_w * 0.75  # fallback estimate
        
        # Heights (vertical distances)
        torso_h = abs(hp_mid[1] - sh_mid[1])
        leg_h   = abs(((l_an[1]+r_an[1])/2) - ((l_hp[1]+r_hp[1])/2))
        total_h = abs(((l_an[1]+r_an[1])/2) - nose[1])
        
        # Prevent division by zero
        eps = 1e-6
        
        # Body ratios
        s2h = shoulder_w / (hip_w + eps)
        w2h = waist_w    / (hip_w + eps)
        w2s = waist_w    / (shoulder_w + eps)
        t2l = torso_h    / (leg_h + eps)
        
        # Normalized values (normalized to total height)
        norm_sh = shoulder_w / (total_h + eps)
        norm_hp = hip_w      / (total_h + eps)
        norm_wt = waist_w    / (total_h + eps)
        norm_tr = torso_h    / (total_h + eps)
        norm_lg = leg_h      / (total_h + eps)
        
        return {
            's2h':     round(float(s2h), 4),
            'w2h':     round(float(w2h), 4),
            'w2s':     round(float(w2s), 4),
            't2l':     round(float(t2l), 4),
            'norm_sh': round(float(norm_sh), 4),
            'norm_hp': round(float(norm_hp), 4),
            'norm_wt': round(float(norm_wt), 4),
            'norm_tr': round(float(norm_tr), 4),
            'norm_lg': round(float(norm_lg), 4),
        }
    
    def classify_height_category(self, ratios):
        """
        Derives height category from body proportions.
        height_score = norm_lg - 0.3 * t2l
        Thresholds based on population percentile splits (33rd / 67th percentile).
        Female: p33=0.228, p67=0.268  |  Male: p33=0.230, p67=0.265
        """
        norm_lg = ratios['norm_lg']
        t2l     = ratios['t2l']
        score   = norm_lg - 0.3 * t2l
        # Using population percentile thresholds from training dataset
        if score <= 0.228:
            return 'Petite'
        elif score >= 0.268:
            return 'Tall'
        else:
            return 'Average'
