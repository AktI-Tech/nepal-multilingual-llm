import gradio as gr
import cv2
from paddleocr import PaddleOCR
from datetime import datetime
import os
import json
import time

# Clean & minimal PaddleOCR initialization (compatible with latest versions)
ocr = PaddleOCR(
    lang="en",                    # Start with English model - good for Devanagari too
    use_angle_cls=False,          # Disabled to avoid deprecation issues
    show_log=False
)

def process_video(video_path, language="nepali"):
    if video_path is None:
        return "❌ Please upload or record a short video (10-30 seconds).", None, "No video provided."

    print(f"🔄 Starting OCR on: {video_path} | Language: {language}")

    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        return "❌ Could not open video file. Please try MP4 format.", None, "Failed to open video."

    all_text = ""
    frame_count = 0
    processed_frames = 0
    saved_frames = []

    start_time = time.time()

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        frame_count += 1

        # Process every 6th frame to keep it fast on laptop/phone
        if frame_count % 6 == 0:
            processed_frames += 1
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Run OCR
            result = ocr.ocr(rgb_frame, cls=False)
            
            if result and result[0]:
                for line in result[0]:
                    if line and len(line) >= 2:
                        text = line[1][0].strip()
                        score = line[1][1]
                        if score > 0.5 and text:
                            all_text += text + " "

            # Save a few preview frames
            if len(saved_frames) < 6 and frame_count % 25 == 0:
                ts = datetime.now().strftime("%H%M%S")
                frame_path = f"data/archive/frames/frame_{ts}_f{frame_count}.jpg"
                os.makedirs(os.path.dirname(frame_path), exist_ok=True)
                cv2.imwrite(frame_path, frame)
                saved_frames.append(frame_path)

    cap.release()

    all_text = all_text.strip()
    processing_time = round(time.time() - start_time, 1)

    # Save results
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_dir = "data/archive"
    os.makedirs(output_dir, exist_ok=True)

    output_path = f"{output_dir}/transcript_{timestamp}.txt"
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(f"Language: {language}\n")
        f.write(f"Processed: {timestamp}\n")
        f.write(f"Frames total: {frame_count} | Processed: {processed_frames}\n")
        f.write(f"Time: {processing_time} seconds\n\n")
        f.write(all_text if all_text else "[No clear text detected]")

    # Metadata
    metadata = {
        "timestamp": timestamp,
        "language": language,
        "frames_total": frame_count,
        "frames_processed": processed_frames,
        "text_length": len(all_text),
        "processing_time_sec": processing_time,
        "output_file": output_path
    }
    with open(f"{output_dir}/metadata_{timestamp}.json", "w", encoding="utf-8") as f:
        json.dump(metadata, f, ensure_ascii=False, indent=2)

    status_msg = f"✅ Completed! {processed_frames} frames in {processing_time}s → Saved to {output_path}"

    return (
        all_text if all_text else "No readable text found. Try better lighting or slower page flipping.",
        saved_frames,
        status_msg
    )

# ==================== Gradio Interface ====================
with gr.Blocks(title="Nepal Archive Scanner v2.2", theme=gr.themes.Soft()) as demo:
    gr.Markdown("# 🏛️ Nepal Archive Scanner v2.2\n**Digitize National Archives & Nepal Pragya Pratisthan**")

    with gr.Row():
        with gr.Column(scale=1):
            video_input = gr.Video(
                label="📹 Record short video or upload (MP4, 10–30 seconds recommended)",
                sources=["upload", "webcam"],
                height=400
            )
            language_input = gr.Dropdown(
                choices=["nepali", "newar", "tibetan", "maithili", "tamang", "tharu", "english"],
                value="nepali",
                label="Target Language / Script"
            )
            process_btn = gr.Button("🚀 Process Video with OCR", variant="primary", size="large")

        with gr.Column(scale=1):
            output_text = gr.Textbox(label="📝 Extracted Text", lines=15)
            output_gallery = gr.Gallery(label="📸 Sample Frames", height=320)
            status_box = gr.Textbox(label="Status", interactive=False)

    process_btn.click(
        fn=process_video,
        inputs=[video_input, language_input],
        outputs=[output_text, output_gallery, status_box]
    )

    gr.Markdown("""
    **Best practices:**
    - Keep videos short (10–30 seconds)
    - Good lighting and slow, steady page flipping gives best results
    - Start with modern printed books
    - All output is automatically saved in `data/archive/`

    **Next steps:** Integrate Gemma 4 vision for better performance on old manuscripts and Ranjana script.
    """)

if __name__ == "__main__":
    os.makedirs("data/archive/frames", exist_ok=True)
    demo.launch(
        server_name="0.0.0.0",
        server_port=7860,
        share=True,
        show_error=True,
        max_file_size="100MB"
    )