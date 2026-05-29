import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Possession = () => {
    const navigate = useNavigate();
    const [selectedYear, setSelectedYear] = useState('FY 2026-2027');
    const [selectedDistrict, setSelectedDistrict] = useState('all');
    const [dashboardData, setDashboardData] = useState([]);
    const [projectList, setProjectList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const years = [
        'FY 2026-2027',
        'FY 2025-2026',
        'FY 2024-2025',
        'FY 2023-2024',
        'FY 2022-2023',
        'FY 2021-2022',
        'FY 2020-2021',
        'FY 2019-2020',
        'FY 2018-2019',
        'FY 2017-2018',
    ];

    const districts = [
        'all',
        'Ahmedabad',
        'Gandhinagar',
        'Vadodara',
        'Surat',
        'Rajkot',
        'Junagadh',
        'Bhavnagar'
    ];


    const fetchData = async (year, district) => {
        setLoading(true);
        setError(null);
        try {
            const encodedYear = encodeURIComponent(year);
            const [dashboardRes, listRes] = await Promise.all([
                fetch(`https://gujrera.gujarat.gov.in/dashboard/get-district-wise-projects/0/0/${encodedYear}/Gujarat`),
                fetch(`https://gujrera.gujarat.gov.in/dashboard/get-district-wise-projectlist/0/0/${encodedYear}/${district}/all`)
                // https://gujrera.gujarat.gov.in/dashboard/get-district-wise-projectlist/0/0/FY%202026-2027/Ahmedabad/all

            ]);

            if (!dashboardRes.ok || !listRes.ok) {
                throw new Error('Failed to fetch data');
            }

            const dashboardJson = await dashboardRes.json();
            const listJson = await listRes.json();

            setDashboardData(dashboardJson.data || []);
            setProjectList(listJson.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData(selectedYear, selectedDistrict);
    }, [selectedYear, selectedDistrict]);

    const handleViewDetails = (regNo) => {
        navigate('/', { state: { searchRegNo: regNo } });
    };

    const filteredProjectList = projectList.filter(project =>
        project.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.project_address.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-black px-1 py-6 sm:px-1 lg:px-8 text-white">
            <div className="mx-auto max-w-[1400px]">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <h1 className="text-3xl font-bold">Possession Dashboard</h1>
                    <div className="flex gap-4">
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-white outline-none transition focus:border-cyan-400"
                        >
                            {years.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                        <select
                            value={selectedDistrict}
                            onChange={(e) => setSelectedDistrict(e.target.value)}
                            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-white outline-none transition focus:border-cyan-400"
                        >
                            {districts.map(district => (
                                <option key={district} value={district}>{district}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading && <div className="text-slate-400 mb-4">Loading data...</div>}
                {error && <div className="text-rose-400 mb-4 border border-rose-400/40 bg-rose-500/10 px-4 py-3 rounded-xl">{error}</div>}

                {!loading && !error && (
                    <>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                            {dashboardData.map((item, index) => (
                                <div key={index} className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                                    <h3 className="text-lg font-semibold text-cyan-300 mb-2">{item.type}</h3>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <div className="text-slate-400">Total: <span className="text-white font-medium">{item.total}</span></div>
                                        <div className="text-slate-400">Ahmedabad: <span className="text-white font-medium">{item.ahmedabad}</span></div>
                                        <div className="text-slate-400">Gandhinagar: <span className="text-white font-medium">{item.gandhi}</span></div>
                                        <div className="text-slate-400">Vadodara: <span className="text-white font-medium">{item.vadodara}</span></div>
                                        <div className="text-slate-400">Surat: <span className="text-white font-medium">{item.surat}</span></div>
                                        <div className="text-slate-400">Rajkot: <span className="text-white font-medium">{item.rajkot}</span></div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="rounded-2xl border border-slate-700 bg-slate-900 overflow-hidden">
                            <div className="p-5 border-b border-slate-700">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                    <h2 className="text-xl font-semibold">Project List ({filteredProjectList.length})</h2>
                                    <input
                                        type="text"
                                        placeholder="Search by project name or address..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full sm:w-64 rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-white placeholder-slate-400 outline-none transition focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                                    />
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm text-left">
                                    <thead className="bg-slate-800 text-slate-300">
                                        <tr>
                                            <th className="px-4 py-3 font-medium">Project Name</th>
                                            <th className="px-4 py-3 font-medium">Type</th>
                                            <th className="px-4 py-3 font-medium">Promoter</th>
                                            <th className="px-4 py-3 font-medium">Contact</th>
                                            <th className="px-4 py-3 font-medium">District</th>
                                            <th className="px-4 py-3 font-medium">Timeline</th>
                                            <th className="px-4 py-3 font-medium">Address</th>
                                            <th className="px-4 py-3 font-medium text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800">
                                        {filteredProjectList.length > 0 ? (
                                            filteredProjectList.map((project, idx) => (
                                                <tr key={idx} className="hover:bg-slate-800/50 transition">
                                                    <td className="px-4 py-3 font-medium text-white">{project.projectName}</td>
                                                    <td className="px-4 py-3 text-slate-300">{project.projectType}</td>
                                                    <td className="px-4 py-3 text-slate-300">{project.promoterName}</td>
                                                    <td className="px-4 py-3 text-slate-300">
                                                        <div>{project.pr_mobile_no}</div>
                                                        <div className="text-xs text-slate-500">{project.pmtr_email_id}</div>
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-300">{project.districtName}</td>
                                                    <td className="px-4 py-3 text-slate-300 text-xs whitespace-nowrap">
                                                        <div>Start: {project.startDate}</div>
                                                        <div>End: {project.endDate}</div>
                                                        {project.extDate && <div className="text-amber-400">Ext: {project.extDate}</div>}
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-400 text-xs max-w-[300px] break-words">
                                                        {project.project_address}
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <button
                                                            onClick={() => handleViewDetails(project.regNo)}
                                                            className="rounded-lg border border-[#26477c] bg-[#26477c] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#1e40af] whitespace-nowrap"
                                                        >
                                                            View Details
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="8" className="px-4 py-8 text-center text-slate-400">
                                                    {searchQuery ? `No projects found matching "${searchQuery}".` : `No projects found for ${selectedYear}.`}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Possession;