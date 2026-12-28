import { useState } from "react";

function DownloadTestFile() {
    const [id, setId] = useState("")

    const download_file = async (event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        try {
            if (!id)
                throw new Error("Must enter an test id to download file");
            params.append('id', id);

            const response = await fetch(`http://localhost:8000/api/download_test?${params}`);
            if (!response.ok) {
                const body = await response.json();
                throw new Error(body.detail);
            }
            
            console.log("response: " + response.headers.get("Content-Disposition"))
            const disposition = response.headers.get("Content-Disposition")
            console.log(disposition)
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = decodeURIComponent(disposition.split("UTF-8''")[1]);
            link.click()
        } catch (e) {
            alert(e.message);
            console.error(e);
        }
    }

    return <div className="download-test">
        <h2>Download Test File</h2>
        <form className="download-form" onSubmit={download_file}>
            <div className="form-grid">
                <div className="field">
                    <label htmlFor="test-id">Enter Test ID:</label>
                    <input 
                        type="text"
                        id="test-id"
                        value={id}
                        onChange={(e) => setId(e.target.value)}
                    />
                </div>
                <button type="submit" id="download-btn">Download</button>
            </div>
        </form>
    </div>
}

export default DownloadTestFile;