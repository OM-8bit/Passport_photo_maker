from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import io
import base64
import asyncio
from PIL import Image, ImageOps, ImageEnhance
import numpy as np
from rembg import remove
import uvicorn

app = FastAPI(
    title="Passport Enterprise API",
    description="High-performance Passport Processing",
    version="2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ImageProcessRequest(BaseModel):
    image_data: str
    dpi: Optional[int] = 300

class CropRequest(BaseModel):
    image_data: str
    crop_box: dict

class EnhanceRequest(BaseModel):
    image_data: str
    brightness: Optional[float] = 1.0
    contrast: Optional[float] = 1.0
    saturation: Optional[float] = 1.0
    sharpness: Optional[float] = 1.0
    border_size: Optional[int] = 0

class SheetRequest(BaseModel):
    image_data: str
    layout: str
    dpi: Optional[int] = 300

def decode_base64_image(data: str) -> Image.Image:
    if data.startswith('data:image'):
        data = data.split(',')[1]
    image_bytes = base64.b64decode(data)
    return Image.open(io.BytesIO(image_bytes)).convert('RGB')

def encode_image(img: Image.Image) -> str:
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    return base64.b64encode(buffered.getvalue()).decode()

async def remove_background_async(img: Image.Image) -> Image.Image:
    def remove_bg():
        out = remove(img)
        bg = Image.new("RGBA", out.size, "WHITE")
        combined = Image.alpha_composite(bg, out)
        return combined.convert("RGB")
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, remove_bg)

def create_passport_image(img: Image.Image, dpi: int) -> Image.Image:
    w_mm, h_mm = 35, 45
    w_px = int(w_mm * dpi / 25.4)
    h_px = int(h_mm * dpi / 25.4)
    return img.resize((w_px, h_px), Image.Resampling.LANCZOS)

def enhance_image(img: Image.Image, brightness: float, contrast: float, saturation: float, sharpness: float, border_size: int) -> Image.Image:
    if brightness is not None and brightness != 1.0:
        img = ImageEnhance.Brightness(img).enhance(brightness)
    if contrast is not None and contrast != 1.0:
        img = ImageEnhance.Contrast(img).enhance(contrast)
    if saturation is not None and saturation != 1.0:
        img = ImageEnhance.Color(img).enhance(saturation)
    if sharpness is not None and sharpness != 1.0:
        img = ImageEnhance.Sharpness(img).enhance(sharpness)
    if border_size is not None and border_size > 0:
        img = ImageOps.expand(img, border=border_size, fill='black')
    return img

def create_sheet(img: Image.Image, layout: str, dpi: int) -> Image.Image:
    layout_configs = {
        "6_4x6": {"size": (int(4 * dpi), int(6 * dpi)), "rows": 3, "cols": 2, "spacing": 12},
        "8_4x6": {"size": (int(4 * dpi), int(6 * dpi)), "rows": 4, "cols": 2, "spacing": 6},
        "20_a4": {"size": (int(210 * dpi / 25.4), int(297 * dpi / 25.4)), "rows": 4, "cols": 5, "spacing": 8},
        "36_a4": {"size": (int(210 * dpi / 25.4), int(297 * dpi / 25.4)), "rows": 6, "cols": 6, "spacing": 5}
    }

    config = layout_configs.get(layout)
    if not config:
        raise HTTPException(status_code=400, detail="Invalid layout")

    sheet = Image.new("RGB", config["size"], "white")
    cols, rows = config["cols"], config["rows"]
    spacing = config["spacing"]

    w, h = img.size
    total_w = cols * w + spacing * (cols - 1)
    total_h = rows * h + spacing * (rows - 1)

    start_x = max(20, (config["size"][0] - total_w) // 2)  # 💡 Only index 0 for width
    start_y = max(20, (config["size"][1] - total_h) // 2)  # 💡 Only index 1 for height

    for r in range(rows):
        for c in range(cols):
            x = start_x + c * (w + spacing)
            y = start_y + r * (h + spacing)
            if x + w <= config["size"][0] and y + h <= config["size"][1]:
                sheet.paste(img, (x, y))
    return sheet

@app.get("/")
async def root():
    return {"message": "Passport Enterprise API healthy"}

@app.post("/api/upload")
async def upload_api(file: UploadFile = File(...)):
    if not file.content_type.startswith("image"):
        raise HTTPException(status_code=400, detail="File must be image")
    content = await file.read()
    img = Image.open(io.BytesIO(content)).convert('RGB')
    return {
        "success": True,
        "image_data": encode_image(img),
        "width": img.width,
        "height": img.height
    }

@app.post("/api/remove-background")
async def remove_background_api(request: ImageProcessRequest):
    img = decode_base64_image(request.image_data)
    processed = await remove_background_async(img)
    return {"success": True, "image_data": encode_image(processed)}

@app.post("/api/crop")
async def crop_api(request: CropRequest):
    img = decode_base64_image(request.image_data)
    box = request.crop_box
    cropped = img.crop((box['x'], box['y'], box['x'] + box['width'], box['y'] + box['height']))
    return {"success": True, "image_data": encode_image(cropped)}

@app.post("/api/enhance")
async def enhance_api(request: EnhanceRequest):
    img = decode_base64_image(request.image_data)
    enhanced = enhance_image(img, request.brightness, request.contrast, request.saturation, request.sharpness, request.border_size)
    return {"success": True, "image_data": encode_image(enhanced)}

@app.post("/api/create-passport")
async def create_passport_api(request: ImageProcessRequest):
    img = decode_base64_image(request.image_data)
    passport = create_passport_image(img, request.dpi)
    return {"success": True, "image_data": encode_image(passport), "width": passport.width, "height": passport.height}

@app.post("/api/create-sheet")
async def create_sheet_api(request: SheetRequest):
    img = decode_base64_image(request.image_data)
    sheet = create_sheet(img, request.layout, request.dpi)
    return {"success": True, "image_data": encode_image(sheet)}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "version": "2.0"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8001)
