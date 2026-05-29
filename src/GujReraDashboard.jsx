import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';

const GujReraDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchTerm, setSearchTerm] = useState(location.state?.searchRegNo || '');
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [blockDetails, setBlockDetails] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [info, setInfo] = useState('Search a project to begin.');
    const [searched, setSearched] = useState(false);
    const [globalExportList, setGlobalExportList] = useState([]);

    useEffect(() => {
        if (location.state?.searchRegNo) {
            const regNo = location.state.searchRegNo;
            setSearchTerm(regNo);
            handleSearch(null, regNo);
            navigate('.', { replace: true, state: {} });
        }
    }, [location.state?.searchRegNo]);

    const getProjectName = (project) => project?.name || project?.entityName || project?.projectName || 'Project';
    const getProjectType = (project) => project?.type || project?.ptype || project?.projectType || 'N/A';
    const isMixedDevelopmentProject = (project) =>
        getProjectType(project).trim().toLowerCase() === 'mixed development' || "Residential/Group Housing";

    const exportHeaders = ['name', 'number', 'block number', 'flatno', 'status'];

    const mapRow = (row, fallbackBlockName) => ({
        name: row?.alloteeName || row?.name || '',
        number: row?.mobileNumber || '',
        'block number': row?.blockName || fallbackBlockName || '',
        flatno: row?.flatNo || '',
        status: row?.status || '',
    });

    const filterBookedOnly = (data) => {
        return data.filter(item =>
            item?.status?.toLowerCase() === 'booked' || item?.alloteeName
        );
    };

    const getDataStats = (data) => {
        const booked = data.filter(item =>
            item?.status?.toLowerCase() === 'booked' || item?.alloteeName
        ).length;
        const total = data.length;
        const unbooked = total - booked;
        return { total, booked, unbooked };
    };

    const handleSearch = async (e, customSearchTerm = null) => {
        if (e) e.preventDefault();
        const queryToSearch = customSearchTerm || searchTerm;

        if (!queryToSearch.trim()) {
            setError("Please enter a search term.");
            return;
        }

        setSearched(true);
        setLoading(true);
        setError(null);
        setInfo('Searching projects...');
        setProjects([]);
        setSelectedProject(null);
        setBlockDetails([]);

        try {
            const response = await fetch('https://gujrera.gujarat.gov.in/project_reg/public/global-search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    "query": queryToSearch,
                    "startWith": 0,
                    "dataSize": 25
                })
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();

            const list = Array.isArray(data?.data) ? data.data : [];
            const mixedDevelopmentProjects = list.filter(isMixedDevelopmentProject);

            setProjects(mixedDevelopmentProjects);
            setInfo(
                mixedDevelopmentProjects.length
                    ? `${mixedDevelopmentProjects.length} mixed development project(s) loaded.`
                    : 'No Mixed Development project found for current search.'
            );
        } catch (err) {
            setError(`Failed to fetch projects: ${err.message}`);
            setInfo('Search failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleViewProject = async (project) => {
        if (!project?.entityId) {
            setError('entityId not found in selected project.');
            return;
        }

        setSelectedProject(project);
        setLoading(true);
        setError(null);
        setInfo('Loading dashboard details...');
        setBlockDetails([]);

        try {
            const qtrResponse = await fetch(`https://gujrera.gujarat.gov.in/quarter/public/get-qtr-form-details/${project.entityId}`);
            if (!qtrResponse.ok) throw new Error(`Failed to get quarter form details. Status: ${qtrResponse.status}`);
            const qtrData = await qtrResponse.json();
            const formThreeId = qtrData?.data?.formThreeId;
            if (!formThreeId) throw new Error("FormThreeId not found in the response.");

            const blockChartResponse = await fetch(`https://gujrera.gujarat.gov.in/dashboard/get-all-block-chart-details-by-id/${project.entityId}`);
            if (!blockChartResponse.ok) throw new Error(`Failed to get block chart details. Status: ${blockChartResponse.status}`);
            const blockChartData = await blockChartResponse.json();
            const blocks = blockChartData?.data;
            if (!blocks || blocks.length === 0) throw new Error("No blocks found for this project.");

            const blockPromises = blocks.map((block) => {
                return fetch('https://gujrera.gujarat.gov.in/formthree/public/get-inv-details-for-view', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        "formThreeId": formThreeId,
                        "blockName": block.bname
                    })
                }).then(res => {
                    if (!res.ok) {
                        return { blockName: block.bname, data: [], raw: null, error: `HTTP error! Status: ${res.status}` };
                    }
                    return res.json().then(invData => ({
                        blockName: block.bname,
                        data: Array.isArray(invData?.data) ? invData.data : [],
                        raw: invData,
                        error: null
                    }));
                }).catch(err => {
                    return { blockName: block.bname, data: [], raw: null, error: err.message };
                });
            });

            const results = await Promise.all(blockPromises);
            setBlockDetails(results);
            setInfo(`Loaded ${results.length} block(s) for ${getProjectName(project)}.`);

        } catch (err) {
            setError(`An error occurred: ${err.message}`);
            setInfo('Dashboard loading failed.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const isInvalidNumber = (num) => {
        const cleanNum = num?.toString().trim();
        return ['1234567890', '9999999999', '0987654321'].includes(cleanNum);
    };

    const downloadBlockExcel = (blockData, projectName) => {
        if (!blockData || !blockData.data || blockData.data.length === 0) {
            alert(`No data available to export for Block ${blockData.blockName}.`);
            return;
        }

        const bookedData = filterBookedOnly(blockData.data);
        const mappedData = bookedData.map((row) => mapRow(row, blockData.blockName));

        const seenNumbers = new Set();
        const finalData = [];
        mappedData.forEach(row => {
            const number = row.number ? row.number.toString().trim() : '';
            if (number && number !== '') {
                if (isInvalidNumber(number) || seenNumbers.has(number)) return;
                seenNumbers.add(number);
            }
            finalData.push(row);
        });

        if (finalData.length === 0) {
            alert(`No valid booked data available to export for Block ${blockData.blockName}.`);
            return;
        }

        const worksheet = XLSX.utils.json_to_sheet(finalData, { header: exportHeaders });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'InventoryDetails');
        XLSX.writeFile(workbook, `${projectName} - Block ${blockData.blockName}.xlsx`);
    };

    const handleExportBlock = (block) => {
        downloadBlockExcel(block, getProjectName(selectedProject));
    };

    const handleExportExcel = () => {
        if (!selectedProject || blockDetails.length === 0) {
            alert("No block data available to export.");
            return;
        }
        blockDetails.forEach((block) => downloadBlockExcel(block, getProjectName(selectedProject)));
    };

    const handleAddToGlobalExport = () => {
        if (!selectedProject || blockDetails.length === 0) {
            alert("No block data available to add.");
            return;
        }

        const projectName = getProjectName(selectedProject);
        if (globalExportList.some(p => p.projectName === projectName)) {
            alert(`${projectName} is already in the global export list.`);
            return;
        }

        setGlobalExportList(prev => [...prev, { projectName: projectName, blocks: blockDetails }]);
        alert(`Added ${projectName} to global export list. Total projects in list: ${globalExportList.length + 1}`);
    };

    const handleDownloadGlobalExport = () => {
        if (globalExportList.length === 0) {
            alert("No data in global export list.");
            return;
        }

        const workbook = XLSX.utils.book_new();
        let allData = [];
        const seenNumbers = new Set();

        globalExportList.forEach((project) => {
            allData.push({ name: `${project.projectName}`, number: '', 'block number': '', flatno: '', status: '' });

            project.blocks.forEach(block => {
                if (block.data && block.data.length > 0) {
                    filterBookedOnly(block.data).forEach(row => {
                        const mappedRow = mapRow(row, block.blockName);
                        const number = mappedRow.number ? mappedRow.number.toString().trim() : '';
                        if (number && number !== '') {
                            if (isInvalidNumber(number) || seenNumbers.has(number)) return;
                            seenNumbers.add(number);
                        }
                        allData.push(mappedRow);
                    });
                }
            });
            allData.push({ name: '', number: '', 'block number': '', flatno: '', status: '' });
        });

        const worksheet = XLSX.utils.json_to_sheet(allData, { header: exportHeaders });
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Global_Export');
        XLSX.writeFile(workbook, 'Global_Export_Data.xlsx');
    };

    const bookedStats = blockDetails.reduce((acc, block) => {
        const stats = getDataStats(block.data);
        return {
            total: acc.total + stats.total,
            booked: acc.booked + stats.booked,
            unbooked: acc.unbooked + stats.unbooked
        };
    }, { total: 0, booked: 0, unbooked: 0 });

    return (
        <div className="min-h-screen bg-black">
            <div className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
                <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-3 px-4 py-4 sm:px-6 lg:px-8">
                    <form className="grid w-full max-w-4xl gap-3 sm:grid-cols-[1fr_auto]" onSubmit={handleSearch}>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search projects..."
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-xl border border-[#26477c] bg-[#26477c] px-5 py-3 font-semibold text-white transition hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? 'Searching...' : 'Search'}
                        </button>
                    </form>
                </div>
            </div>

            <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-white sm:text-4xl">Dashboard</h1>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
                        <p className="text-2xl font-bold text-white">{projects.length}</p>
                        <p className="mt-1 text-sm text-slate-400">Projects</p>
                    </div>
                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
                        <p className="text-2xl font-bold text-white">{blockDetails.length}</p>
                        <p className="mt-1 text-sm text-slate-400">Blocks</p>
                    </div>
                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
                        <p className="text-2xl font-bold text-white">{bookedStats.booked}</p>
                        <p className="mt-1 text-sm text-slate-400">Booked Units</p>
                    </div>
                    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
                        <p className="text-2xl font-bold text-white">{bookedStats.unbooked}</p>
                        <p className="mt-1 text-sm text-slate-400">Unbooked Units</p>
                    </div>
                    <div className="flex flex-col justify-between rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
                        <div>
                            <p className="text-2xl font-bold text-indigo-300">{globalExportList.length}</p>
                            <p className="mt-1 text-sm text-indigo-400">Export Cart</p>
                        </div>
                        <button
                            onClick={handleDownloadGlobalExport}
                            disabled={globalExportList.length === 0}
                            className="mt-2 w-full rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Download All
                        </button>
                    </div>
                </div>

                {error && <div className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}
                {!error && <div className="mt-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-100">{info}</div>}

                {projects.length > 0 && (
                    <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-900 p-5">
                        <h2 className="text-xl font-semibold text-white">Search Results</h2>
                        <ul className="mt-4 grid gap-3">
                            {projects.map(p => (
                                <li key={p.entityId || getProjectName(p)} className="grid items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 p-3 sm:grid-cols-[1fr_auto]">
                                    <span className="text-sm text-slate-200">{getProjectName(p)} ({getProjectType(p)})</span>
                                    <button
                                        onClick={() => handleViewProject(p)}
                                        disabled={loading}
                                        className="rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        View Details
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {selectedProject && (
                    <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-900 p-5">
                        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h2 className="text-xl font-semibold text-white">Dashboard for: {getProjectName(selectedProject)}</h2>
                            <div className="flex flex-wrap items-center gap-3">
                                <button
                                    onClick={handleExportExcel}
                                    disabled={loading || blockDetails.length === 0}
                                    className="rounded-xl border border-[#26477c] bg-[#26477c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Export All Blocks
                                </button>
                                <button
                                    onClick={handleAddToGlobalExport}
                                    disabled={loading || blockDetails.length === 0}
                                    className="rounded-xl border border-indigo-500/50 bg-indigo-500/20 px-4 py-2.5 text-sm font-semibold text-indigo-200 transition hover:bg-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    + Add to Export Cart
                                </button>
                            </div>
                        </div>

                        {loading && <div className="mt-3 text-sm text-slate-400">Loading block details...</div>}

                        <div className="mt-4 grid gap-4">
                            {blockDetails.map((block, index) => {
                                const stats = getDataStats(block.data);
                                const bookedOnlyData = filterBookedOnly(block.data);
                                return (
                                    <div key={index} className="rounded-xl border border-slate-700 bg-slate-950/70 p-4">
                                        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
                                            <div>
                                                <h3 className="text-lg font-semibold text-white">Block: {block.blockName}</h3>
                                                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                                    <span className="rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-emerald-200">Booked: {stats.booked}</span>
                                                    <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-amber-200">Unbooked: {stats.unbooked}</span>
                                                    <span className="rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 text-cyan-200">Total: {stats.total}</span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleExportBlock(block)}
                                                className="rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
                                            >
                                                Export Block
                                            </button>
                                        </div>

                                        {block.error && <div className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">Error: {block.error}</div>}

                                        {bookedOnlyData.length > 0 ? (
                                            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-700">
                                                <table className="min-w-full text-sm">
                                                    <thead className="bg-slate-800 text-slate-200">
                                                        <tr>
                                                            {exportHeaders.map((key) => <th key={key} className="px-3 py-2 text-left font-medium">{key}</th>)}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {bookedOnlyData.map((row, i) => {
                                                            const displayRow = mapRow(row, block.blockName);
                                                            return (
                                                                <tr key={i} className="border-t border-slate-800 text-slate-300">
                                                                    <td className="px-3 py-2">{displayRow.name || '—'}</td>
                                                                    <td className="px-3 py-2">{displayRow.number || '—'}</td>
                                                                    <td className="px-3 py-2">{displayRow['block number'] || '—'}</td>
                                                                    <td className="px-3 py-2">{displayRow.flatno || '—'}</td>
                                                                    <td className="px-3 py-2">{displayRow.status || '—'}</td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : !block.error && (
                                            <p className="mt-3 text-sm text-slate-400">No booked units found for this block.</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GujReraDashboard;