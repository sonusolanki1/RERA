import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { MdClose, MdMenu, MdOutlineDashboard } from 'react-icons/md';

const Sidebar = () => {
    return (
        <div className="flex h-full flex-col gap-3 p-4">
            <div className="flex items-center gap-3 border-b border-slate-700 pb-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#26477c] font-bold text-white"><img src="/logo.png" alt="Logo" /></div>
                <div>
                    <h2 className="text-base font-semibold text-white">LEGEND</h2>
                    <p className="text-xs text-slate-400">dictionary</p>
                </div>
            </div>

            <nav className="grid gap-2">
                <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                        `inline-flex items-center rounded-xl border px-3 py-2 text-sm transition ${isActive
                            ? 'border-[#26477c] bg-slate-800 text-white'
                            : 'border-transparent text-slate-200 hover:border-slate-600 hover:bg-slate-800/80'
                        }`
                    }
                >
                    <MdOutlineDashboard className="mr-2 h-4 w-4" /> Dashboard
                </NavLink>
                <NavLink
                    to="/possession"
                    className={({ isActive }) =>
                        `inline-flex items-center rounded-xl border px-3 py-2 text-sm transition ${isActive
                            ? 'border-[#26477c] bg-slate-800 text-white'
                            : 'border-transparent text-slate-200 hover:border-slate-600 hover:bg-slate-800/80'
                        }`
                    }
                >
                    <MdOutlineDashboard className="mr-2 h-4 w-4" /> Possession
                </NavLink>
            </nav>
        </div>
    );
};

const DashboardLayout = () => {
    const [open, setOpen] = useState(false);

    return (
        <div className="min-h-screen bg-black md:grid md:grid-cols-[250px_1fr] md:items-start">
            <button
                type="button"
                className="sticky top-0 z-20 flex w-full items-center gap-2 border-b border-slate-700 bg-slate-900 px-4 py-3 text-left text-sm font-medium text-slate-100 md:hidden"
                onClick={() => setOpen((prev) => !prev)}
            >
                {open ? <MdClose className="h-5 w-5" /> : <MdMenu className="h-5 w-5" />}
                <span>{open ? 'Close Menu' : 'Menu'}</span>
            </button>

            <div
                className={`${open ? 'block' : 'hidden'} border-b border-slate-700 bg-slate-900 md:sticky md:top-0 md:block md:h-screen md:self-start md:overflow-y-auto md:border-b-0 md:border-r`}
            >
                <Sidebar />
            </div>

            <main className="min-w-0 bg-black">
                <Outlet />
            </main>
        </div>
    );
};

export default DashboardLayout;