import { useState } from "react";

function FileUpload() {
    const [selectedFile, setSelectedFile] = useState("");
    // Format must be "YYYY-MM-DDTHH:mm"
    const [dateTime, setDateTime] = useState("");
    const [testStand, setTestStand] = useState("");
    const [testType, setTestType] = useState("");
    const [tester, setTester] = useState("");
    const [componentTested, setComponentTested] = useState("");
    const [notes, setNotes] = useState("");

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
            const formatedDate = new Date(dateTime).toISOString();

            formData.append("item", selectedFile);
            formData.append("run_date", formatedDate);
            formData.append("test_stand", testStand);
            formData.append("test_type", testType);
            formData.append("tester", tester);
            formData.append("component_tested", componentTested);
            formData.append("notes", notes);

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
        <h2>Upload a test run</h2>
        <form className="upload-form" onSubmit={upload_file}>
            <div className="form-grid">
                <div className="field">
                    <label htmlFor="run-time">Enter Time and Date Test was Executed:</label>
                    <input 
                        id="run-time" 
                        type="datetime-local" 
                        value={dateTime} 
                        onChange={(e) => setDateTime(e.target.value)}
                        required
                    />
                </div>
                <div className="field">
                    <label htmlFor="stand">Test Stand:</label>
                    <input 
                        id="stand" 
                        type="text" 
                        value={testStand} 
                        onChange={(e) => setTestStand(e.target.value)}
                        placeholder="Enter Test Stand..."
                        required
                    />
                </div>
                <div className="field">
                    <label htmlFor="type">Test Type:</label>
                    <input
                        id="type"
                        type="text"
                        value={testType}
                        onChange={(e) => setTestType(e.target.value)}
                        placeholder="Enter Test Type..."
                        required
                    />
                </div>
                <div className="field">
                    <label htmlFor="operator">Operator:</label>
                    <input
                        id="operator"
                        type="text"
                        value={tester}
                        onChange={(e) => setTester(e.target.value)}
                        placeholder="Enter Operator Name..."
                        required
                    />
                </div>
                <div className="field">
                    <label htmlFor="component">Component Tested:</label>
                    <input
                        id="component"
                        type="text"
                        value={componentTested}
                        onChange={(e) => setComponentTested(e.target.value)}
                        placeholder="Enter name of the component tested..."
                    />
                </div>
                <div className="field field-wide">
                    <label htmlFor="note">Notes:</label>
                    <textarea
                        id="note"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={4}
                        cols={30}
                        placeholder="Enter testing notes..."
                    />
                </div>
                <div className="field field-wide">
                    <label htmlFor="file-upload">Select test file:</label>
                    <input type="file" id="file-upload" name="uploaded_file" onChange={get_file} />
                </div>
            </div>
            <button id="upload-btn" type="submit">Upload</button>
        </form>
    </div>
}

export default FileUpload;