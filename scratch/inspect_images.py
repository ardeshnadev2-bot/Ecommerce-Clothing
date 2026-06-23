import os
from PIL import Image

def inspect():
    folder = r"c:\123\123\lehanga_photos"
    if not os.path.exists(folder):
        print(f"Folder {folder} does not exist")
        return
    
    files = [f for f in os.listdir(folder) if f.endswith('.jpg')]
    print(f"Total jpg files: {len(files)}")
    
    for i in range(1, min(11, len(files) + 1)):
        filename = f"lehanga_{i}.jpg"
        filepath = os.path.join(folder, filename)
        if os.path.exists(filepath):
            try:
                with Image.open(filepath) as img:
                    print(f"{filename}: {img.format}, size={img.size}, mode={img.mode}")
            except Exception as e:
                print(f"{filename}: Failed to open - {e}")
        else:
            print(f"{filename}: Does not exist")

if __name__ == "__main__":
    inspect()
