# train.py  — Run this first before deploying
if __name__ == "__main__":
    from main_pipeline import train_models
    
    female_results, male_results = train_models(
        female_csv='female_realworld_dataset.csv',
        male_csv='male_realworld_dataset.csv',
        use_genetic_opt=True,   # Set False for quick test run
        n_trials=20             # Reduced n_trials to 20 to speed up execution by default
    )
    
    print("\nTraining complete! Models saved to ./saved_models/")
    print("Run: uvicorn main_pipeline:app --host 0.0.0.0 --port 8000 --reload  to start the API")
