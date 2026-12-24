
function FileUpload() {
    return <div className="file-upload">
        <form action="/upload" method="post" encType="multipart/form-data" className="upload-form">
            <label for="file-upload">Select test file:</label>
            <input type="file" id="file-upload" name="uploaded_file" />
            <button id="upload-btn" type="submit">Upload</button>
        </form>
    </div>
}

export default FileUpload;