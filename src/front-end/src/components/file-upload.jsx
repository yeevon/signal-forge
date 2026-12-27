import { useState } from "react";

function FileUpload() {
    const [selectedFile, setSelectedFile] = useState(null);

    const get_file = (event) => {
        setSelectedFile(event.target.files[0])
    }

    const upload_file = async (event) => {
        event.preventDefault();
        try {
            if (!selectedFile) {
                throw new Error("Please select a file first.")
            }

            const formData = new FormData();
            formData.append("item", selectedFile);

            const response = await fetch("http://localhost:8000/api/upload_file", {
                method: "Post",
                body: formData
            });

            if (!response.ok) {
                const body = await response.json()
                throw new Error(body.detail);
            }
            alert("Upload successful")
            console.log("Success: File has been uploaded")
            window.location.reload()
        } catch (e) {
            var message = e
            alert(message)
            console.error(message);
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