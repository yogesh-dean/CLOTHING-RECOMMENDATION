import requests
import json
import os

API_URL = "http://127.0.0.1:8000/recommend"

def test_api():
    print("\n--- Clothing Recommendation Tester ---")
    image_path = input("Enter the path to the image you want to test (e.g. D:\\ML_Project\\test\\fullbody.jpeg): \n> ").strip()
    
    if not image_path:
        image_path = r"D:\ML_Project\test\fullbody.jpeg"
        print(f"Using default: {image_path}")

    if not os.path.exists(image_path):
        print(f"Error: image not found at {image_path}")
        return

    gender = input("Enter gender (male or female): \n> ").strip().lower()
    if gender not in ["male", "female"]:
        print("Defaulting gender to female...")
        gender = "female"

    print(f"\nSending {image_path} to the integrated API as {gender.upper()}...")
    
    with open(image_path, "rb") as img_file:
        files = {"image": img_file}
        data = {"gender": gender}
        
        response = None
        try:
            response = requests.post(API_URL, files=files, data=data)
            response.raise_for_status()
            
            # Print the beautifully formatted JSON response
            result = response.json()
            print("\n" + "="*50)
            print("INTEGRATED API RESPONSE")
            print("="*50)
            print(json.dumps(result, indent=4))
            
        except requests.exceptions.RequestException as e:
            print(f"\nAPI Error: {e}")
            if response is not None:
                print(response.text)

if __name__ == "__main__":
    test_api()
