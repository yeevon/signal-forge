import { useState } from "react";

function DisplayData() {
    const [testData, setTestData] = useState([]);
    const [fileName, setFileName] = useState("");
    const [runDate, setRunDate] = useState("");
    const [testStand, setTestStand] = useState("");
    const [testType, setTestType] = useState("");
    const [tester, setTester] = useState("");
    const [component, setComponent] = useState("");

    const headers = testData.length > 0 ? Object.keys(testData[0]) : [];

    const search = async (event) => {
        event.preventDefault();
        const params = new URLSearchParams();

        if (fileName)
            params.append('file_name', fileName);
        if (testStand)
            params.append('test_stand', testStand);
        if  (runDate)
            params.append('run_date', runDate);
        if (testType)
            params.append('test_type', testType);
        if (tester)
            params.append('tester', tester);
        if (component)
            params.append('component', component);
        
        try {
            const response = await fetch(`http://localhost:8000/api/get_data?${params}`)
            if (!response.ok) {
                const body = await response.json();
                throw new Error(body.detail);
            }
            setTestData(await response.json())
        } catch (e) {
            alert(e)
            console.error(e)
        } 
    };

    return (
        <div className="display-run-data">
            <form className="search-parameters" onSubmit={search}>
                <div className="file-name">
                    <label htmlFor="file-name">File Name:</label>
                    <input 
                        type="text"
                        id="file-name"
                        value={fileName}
                        onChange={(e) => setFileName(e.target.value)}
                    />
                </div>
                <div className="run-date">
                    <label htmlFor="run-date">Run Date:</label>
                    <input 
                        type="datetime-local"
                        id="run-date"
                        value={runDate}
                        onChange={(e) => setRunDate(e.target.value)}
                    />
                </div>
                <div className="test-stand">
                    <label htmlFor="test-stand">Test Stand:</label>
                    <input 
                        type="text"
                        id="test-stand"
                        value={testStand}
                        onChange={(e) => setTestStand(e.target.value)}
                    />
                </div>
                <div className="test-type">
                    <label htmlFor="test-type">Test Type:</label>
                    <input 
                        type="text"
                        id="test-type"
                        value={testType}
                        onChange={(e) => setTestType(e.target.value)}
                    />
                </div>
                <div className="tester">
                    <label htmlFor="tester">Operator:</label>
                    <input 
                        type="text"
                        id="tester"
                        value={tester}
                        onChange={(e) => setTester(e.target.value)}
                    />
                </div>
                <div className="component-tested">
                    <label htmlFor="component-tested">Component Tested:</label>
                    <input 
                        type="text"
                        id="component-tested"
                        value={component}
                        onChange={(e) => setComponent(e.target.value)}
                    />
                </div>
                <button id="search-btn" type="submit">Search</button>
            </form>
            <table className="data-table">
                <thead>
                    <tr>
                        {headers.map((header) => (
                            <th key={header}>{header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {testData.map((row, rowIndex) => (
                        <tr key={row.id ?? rowIndex}>
                            {headers.map((header) => (
                                <td key={header}>{row[header]}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    ) 
}

export default DisplayData