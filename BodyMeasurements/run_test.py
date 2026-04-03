from main_pipeline import predict_from_image
import json

def main():
    image_path = "boy_test.png"
    print("Extracting body measurements and running models on", image_path)
    
    try:
        # User uploaded image of a male
        result = predict_from_image(image_path, gender="male")
        with open("output_results.json", "w") as f:
            json.dump(result, f, indent=2)
        print("\nResults saved to output_results.json")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
