import { useState } from "react";

function FileUpload() {
    const [selectedFile, setSelectedFile] = useState(null);

    const get_file = (event) => {
        setSelectedFile(event.target.files[0])
    }

    const upload_file = async (event) => {
        event.preventDefault();
       
        if (!selectedFile) {
            alert("Please select a file first.")
            return;
        }

        const formData = new FormData();
        formData.append("item", selectedFile);

        try {
            const response = await fetch("http://localhost:8000/api/upload_file", {
                method: "Post",
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Upload fail: ${response.status}`);
            }
            // TOOD: display on page upoad was successful and clear input

            console.log("Success: File has been uploaded")
        } catch (e) {
            console.error("Error uploading file:", e);
        }
    }

    return <div className="file-upload">
        <form className="upload-form" onSubmit={upload_file}>
            <label htmlFor="file-upload">Select test file:</label>
            <input type="file" id="file-upload" name="uploaded_file" onChange={get_file} />
            <button id="upload-btn" type="submit">Upload</button>
        </form>
    </div>
}

export default FileUpload;