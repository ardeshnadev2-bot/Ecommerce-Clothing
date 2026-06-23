import os
import shutil

src_dir = r"c:\123\123\lehanga_photos"
dst_dir = r"c:\123\123\frontend\public\images\products"

os.makedirs(dst_dir, exist_ok=True)

copied_count = 0
for i in range(1, 101):
    src_file = f"lehanga_{i}.jpg"
    dst_file = f"lehenga_{i}.jpg"
    
    src_path = os.path.join(src_dir, src_file)
    dst_path = os.path.join(dst_dir, dst_file)
    
    if os.path.exists(src_path):
        shutil.copy2(src_path, dst_path)
        copied_count += 1
    else:
        print(f"Warning: {src_file} does not exist in source directory")

print(f"Successfully copied and renamed {copied_count} lehenga images to public directory.")
