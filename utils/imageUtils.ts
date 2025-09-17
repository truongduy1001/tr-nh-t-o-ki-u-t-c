
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export const createImageGrid = (base64Images: string[]): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (base64Images.length !== 9) {
      return reject(new Error("Exactly 9 images are required to create a 3x3 grid."));
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return reject(new Error("Could not get canvas context."));
    }

    const imagesToLoad = base64Images.map(src => {
      return new Promise<HTMLImageElement>((resolveImg, rejectImg) => {
        const img = new Image();
        img.src = src;
        img.onload = () => resolveImg(img);
        img.onerror = (err) => rejectImg(err);
      });
    });

    Promise.all(imagesToLoad)
      .then(images => {
        const firstImage = images[0];
        const imgWidth = firstImage.width;
        const imgHeight = firstImage.height;
        
        const gridWidth = 3 * imgWidth;
        const gridHeight = 3 * imgHeight;

        canvas.width = gridWidth;
        canvas.height = gridHeight;

        images.forEach((img, index) => {
          const col = index % 3;
          const row = Math.floor(index / 3);
          const x = col * imgWidth;
          const y = row * imgHeight;
          ctx.drawImage(img, x, y, imgWidth, imgHeight);
        });
        
        resolve(canvas.toDataURL('image/png'));
      })
      .catch(error => {
        reject(new Error("Failed to load one or more images for the grid: " + error));
      });
  });
};
