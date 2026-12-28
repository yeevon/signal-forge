import { useState } from "react";

function FileUpload() {
    const [selectedFile, setSelectedFile] = useState(null);
    // Format must be "YYYY-MM-DDTHH:mm"
    const [dateTime, setDateTime] = useState(null);
    const [testStand, setTestStand] = useState(null);
    const [testType, setTestType] = useState(null);
    const [tester, setTester] = useState(null);
    const [componentTested, setComponentTested] = useState(null);
    const [notes, setNotes] = useState(null);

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
        <form className="upload-form" onSubmit={upload_file}>
            <div className="run-data">
                <div className="date-time">
                    <label htmlFor="run-date">Enter Time and Date Test was Executed</label>
                    <input 
                        id="run-time" 
                        type="datetime-local" 
                        value={dateTime} 
                        onChange={(e) => setDateTime(e.target.value)}
                        required
                    />
                </div>
                <div className="run-time-data">
                    <input 
                        id="stand" 
                        type="text" 
                        value={testStand} 
                        onChange={(e) => setTestStand(e.target.value)}
                        placeholder="Enter Test Stand..."
                        required
                    />
                    <input
                        id="test-type"
                        type="text"
                        value={testType}
                        onChange={(e) => setTestType(e.target.value)}
                        placeholder="Enter Test Type..."
                        required
                    />
                    <input
                        id="operator"
                        type="text"
                        value={tester}
                        onChange={(e) => setTester(e.target.value)}
                        placeholder="Enter Operator Name..."
                        required
                    />
                    <input
                        id="component"
                        type="text"
                        value={componentTested}
                        onChange={(e) => setComponentTested(e.target.value)}
                        placeholder="Enter name of the component tested..."
                    />
                    <textarea
                        id="note"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={4}
                        cols={30}
                        placeholder="Enter testing notes..."
                    />
                </div>
            </div>
            <div className="test-file">
                <label htmlFor="file-upload">Select test file:</label>
                <input type="file" id="file-upload" name="uploaded_file" onChange={get_file} />
                <button id="upload-btn" type="submit">Upload</button>
            </div>
        </form>
    </div>
}

export default FileUpload;