import os
try:
    from docx import Document
    from docx.shared import Inches, Pt, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH
except ImportError:
    print("python-docx not installed. Run 'pip install python-docx'")
    exit()

doc = Document()

# --- Title Header ---
title = doc.add_heading(level=0)
title_run = title.add_run('AI-Powered Personalized E-Commerce Recommendation & Virtual Try-On Platform')
title.alignment = WD_ALIGN_PARAGRAPH.CENTER

# --- 1. Core Idea ---
doc.add_heading('1. Project Core Idea', level=1)
p = doc.add_paragraph()
p.add_run('The core idea of this project is to revolutionize the online apparel shopping experience by offering a hyper-personalized styling and e-commerce platform. ').bold = True
p.add_run('Traditional e-commerce platforms force users to guess how a piece of clothing will fit their unique body shape or match their skin tone. Our application solves this by combining advanced Deep Learning algorithms (Convolutional Neural Networks, MediaPipe, and Generative AI) to analyze a user\'s physical attributes from a single uploaded image. Based on this structural and phenotypic analysis, the platform acts as an expert digital stylist—recommending specific clothing cuts, neckline styles, and color palettes, and culminating in a Virtual Try-On (VITON) experience to visualize the final look.')

# --- 2. Architecture & Modules ---
doc.add_heading('2. System Modules', level=1)

# Module A: Skin Tone Detection
doc.add_heading('2.1. Skin Tone Detection (CNN)', level=2)
doc.add_paragraph(
    "Using a customized EfficientNetB3 architecture, the system analyzes the user's upper body and facial features to classify their skin tone into distinct professional categories (e.g., Fair, Wheatish, Dusky, Deep Brown, Deep Intense). "
    "By identifying the exact underlying pigmentation, the system dynamically generates personalized color palettes (such as jewel tones for dusky skin or pastel colors for fair skin) to ensure recommended apparel accurately flatters the user's natural complexion."
)

# Module B: Pose Detection & Body Measurement
doc.add_heading('2.2. Pose Detection & Body Measurement (MediaPipe)', level=2)
doc.add_paragraph(
    "Utilizing Google's MediaPipe Tasks Vision API, the system maps a precise skeletal grid over the user's uploaded front-facing image. "
    "It calculates real-time Euclidean distances between key anatomical joints (shoulders, hips, knees, ankles) to derive critical geometric body ratios (e.g., shoulder-to-hip ratio, torso-to-leg proportions). "
    "This data classifies the user into robust height and body-shape categories (Petite, Average, Tall), forming the structural baseline for outfit geometry."
)

# Module C: Algorithmic Recommendation Engine
doc.add_heading('2.3. ML Recommendation Engine', level=2)
doc.add_paragraph(
    "This module acts as the core decision-maker. We deploy a sophisticated 'Soft Voting Ensemble' comprising Random Forest, XGBoost, and Deep Neural Networks. "
    "Taking the extracted structural ratios and skin tone variables as inputs, the ensemble predicts the most flattering garment styles for 4 distinct categories:"
)
ul1 = doc.add_paragraph(style='List Bullet')
ul1.add_run("Top Type ").bold = True
ul1.add_run("(e.g., CropTop, T-shirt, Blouse)")
ul2 = doc.add_paragraph(style='List Bullet')
ul2.add_run("Bottom/Dress Type ").bold = True
ul2.add_run("(e.g., SlimPants, Wrap Dress, Skirt)")
ul3 = doc.add_paragraph(style='List Bullet')
ul3.add_run("Fit Type ").bold = True
ul3.add_run("(e.g., Regular, Slim, Flowing)")
ul4 = doc.add_paragraph(style='List Bullet')
ul4.add_run("Neckline ").bold = True
ul4.add_run("(e.g., V-Neck, Crew, Square)")

# Module D: VITON Integration
doc.add_heading('2.4. VITON (Virtual Try-On)', level=2)
doc.add_paragraph(
    "Once the algorithmic stylist recommends the perfect garment, the user selects a matching product from the e-commerce inventory. "
    "The image is then passed through a Generative AI VITON (Virtual Try-On Network) pipeline. The VITON model warps and merges the 2D product image realistically onto the user's original body image, fully rendering cloth physics, shadows, and wrapping against the detected skeletal mesh. "
    "This eliminates the 'fitting room' barrier, massively accelerating customer conversion."
)

# --- 3. E-Commerce Integration ---
doc.add_heading('3. The E-Commerce Workflow', level=1)
doc.add_paragraph(
    "When integrated into an e-commerce marketplace, the application drives automated upselling and reduces return rates by delivering a 'try-before-you-buy' luxury stylist experience:"
)
step1 = doc.add_paragraph(style='List Number')
step1.add_run("Upload: ").bold = True
step1.add_run("User uploads a single, casual, full-body selfie.")
step2 = doc.add_paragraph(style='List Number')
step2.add_run("Analyze & Recommend: ").bold = True
step2.add_run("The backend API executes the Skin Tone and Body Measurement algorithms in parallel, returning specific clothing geometry and color palettes that fit the user mathematically.")
step3 = doc.add_paragraph(style='List Number')
step3.add_run("Filter Inventory: ").bold = True
step3.add_run("The e-commerce site dynamically filters its catalog to only display shirts, pants, and dresses matching the AI's structural and color recommendations.")
step4 = doc.add_paragraph(style='List Number')
step4.add_run("Virtual Try-On: ").bold = True
step4.add_run("The user selects a product, and the VITON network places the garment directly onto their body in the preview pane, confirming the system's exact style recommendations visually.")

file_path = r"D:\ML_Project\Project_Core_Idea.docx"
doc.save(file_path)
print(f"Document successfully written to: {file_path}")
