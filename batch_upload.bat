@echo off
echo ==============================================
echo STEP 1: PREPARING CODEBASE (IGNORING DATA)
echo ==============================================
git rm -r -q --cached data
git commit --amend --no-edit

echo.
echo ==============================================
echo STEP 2: PUSHING CORE CODE AND LFS MODELS
echo ==============================================
git push -u origin Bharathwaj

echo.
echo ==============================================
echo STEP 3: BATCH UPLOADING THE 11,000 IMAGES
echo ==============================================
for %%d in ("data\train\Deep_Brown" "data\train\Deep_Intense" "data\train\Dusky" "data\train\Fair" "data\train\Wheatish" "data\val\Deep_Brown" "data\val\Deep_Intense" "data\val\Dusky" "data\val\Fair" "data\val\Wheatish") do (
    echo.
    echo --- SENDING BATCH: %%~d ---
    git add "%%~d"
    git commit -m "Uploading dataset batch: %%~d"
    git push -u origin Bharathwaj
)

echo.
echo ==============================================
echo ALL UPLOADS COMPLETED SUCCESSFULLY!
echo ==============================================
pause
