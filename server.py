import os
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
# Enable CORS for all domains, but specifically we expect requests from content scripts
# In production, you might want to restrict this to specific origins, 
# but for a local tool, allowing all is convenient and safe enough if bound to localhost.
CORS(app)

VOCAB_DIR = 'Vocabulaire'

# Ensure the directory exists
if not os.path.exists(VOCAB_DIR):
    os.makedirs(VOCAB_DIR)

@app.route('/save', methods=['POST'])
def save_translation():
    data = request.json
    
    if not data:
        return jsonify({"error": "No data provided"}), 400
    
    source_text = data.get('source_text')
    target_text = data.get('target_text')
    language = data.get('language', 'unknown')
    
    if not source_text or not target_text:
        return jsonify({"error": "Missing source_text or target_text"}), 400
    
    # Sanitize language to be safe for filenames (basic)
    safe_language = "".join([c for c in language if c.isalnum() or c in (' ', '-', '_')]).strip()
    if not safe_language:
        safe_language = "unknown"
        
    filename = f"{safe_language}.txt"
    file_path = os.path.join(VOCAB_DIR, filename)
    
    try:
        with open(file_path, 'a', encoding='utf-8') as f:
            # Format: source ; target
            f.write(f"{source_text} ; {target_text}\n")
            
        print(f"Saved to {filename}: {source_text} -> {target_text}")
        return jsonify({"status": "success", "message": f"Saved to {filename}"}), 200
        
    except Exception as e:
        print(f"Error saving file: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print(f"Server starting. Saving files to: {os.path.abspath(VOCAB_DIR)}")
    app.run(port=5000, debug=True)
