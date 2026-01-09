import React, { useState } from "react";
import { useTranslation } from "../../contexts/TranslationContext";
import Swal from "sweetalert2";
import { toast, ToastContainer } from "react-toastify";
import Pagination from "../../components/common/Pagination";

const ListTranslations = () => {
    const { translations, loading, editTranslation, deleteTranslation, lang, changeLanguage } = useTranslation();

    const [editing, setEditing] = useState({});
    const [form, setForm] = useState({ key: "", value: "" });
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 50;
    const [adding, setAdding] = useState(false);

    // Build rows safely
    const rows = Object.entries(translations || {}).map(([key, value], index) => ({
        id: index + 1,
        key,
        value,
    }));

    // Filter by search
    const filteredRows = rows.filter((r) =>
        r.key.toLowerCase().includes(search.toLowerCase()) ||
        r.value.toLowerCase().includes(search.toLowerCase())
    );

    const sortedRows = filteredRows.sort((a, b) => (a.key > b.key ? 1 : -1));
    const totalPages = Math.ceil(sortedRows.length / itemsPerPage);
    const paginatedRows = sortedRows.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Add new translation
    const handleAdd = async (e) => {
        e.preventDefault();
        if (!form.key.trim() || !form.value.trim()) {
            toast.error("Both fields required");
            return;
        }
        try {
            setAdding(true);
            await editTranslation(form.key, form.value);
            toast.success("Added");
            setForm({ key: "", value: "" });
        } catch {
            toast.error("Add failed");
        } finally {
            setAdding(false);
        }
    };

    if (loading) return <p>Loading...</p>;

    return (
        <div>
            <div className="d-flex mb-3 gap-2">
                <input
                    type="text"
                    className="form-control"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                    }}
                />
                <select
                    className="form-select"
                    value={lang}
                    onChange={(e) => changeLanguage(e.target.value)}
                >
                    <option value="en">English</option>
                    <option value="bn">Bangla</option>
                </select>
            </div>

            {/* ADD NEW */}
            <form onSubmit={handleAdd} className="card p-3 mb-4 shadow-sm">
                <div className="row g-3">
                    <div className="col-md-5">
                        <input
                            className="form-control"
                            placeholder="Key"
                            value={form.key}
                            onChange={(e) => setForm({ ...form, key: e.target.value })}
                        />
                    </div>
                    <div className="col-md-5">
                        <input
                            className="form-control"
                            placeholder="Value"
                            value={form.value}
                            onChange={(e) => setForm({ ...form, value: e.target.value })}
                        />
                    </div>
                    <div className="col-md-2">
                        <button className="btn btn-success w-100" disabled={adding}>
                            {adding ? "Saving..." : "Add"}
                        </button>
                    </div>
                </div>
            </form>

            {/* TABLE */}
            <div className="table-responsive shadow">
                <table className="table table-bordered table-hover">
                    <thead>
                        <tr>
                            <th>SL</th>
                            <th>Key</th>
                            <th>Value</th>
                            <th className="text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedRows.map((r, i) => (
                            <tr key={r.id}>
                                <td>{(currentPage - 1) * itemsPerPage + i + 1}</td>
                                <td>{r.key}</td>
                                <td>
                                    <input
                                        className="form-control"
                                        value={editing[r.key] ?? r.value}
                                        onChange={(e) =>
                                            setEditing((prev) => ({ ...prev, [r.key]: e.target.value }))
                                        }
                                        onBlur={async (e) => {
                                            const newValue = e.target.value;
                                            if (newValue !== r.value) {
                                                try {
                                                    await editTranslation(r.key, newValue);
                                                    toast.success("Updated", { autoClose: 500 });
                                                } catch {
                                                    toast.error("Update failed", 500);
                                                }
                                            }
                                        }}
                                    />
                                </td>
                                <td className="text-center">
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() =>
                                            Swal.fire({
                                                title: "Delete?",
                                                showCancelButton: true,
                                            }).then(async (res) => {
                                                if (res.isConfirmed) {
                                                    try {
                                                        await deleteTranslation(r.key);
                                                        Swal.fire("Deleted!");
                                                    } catch {
                                                        Swal.fire("Failed!");
                                                    }
                                                }
                                            })
                                        }
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <ToastContainer className="top-right" autoClose={500} />
            {/* PAGINATION */}
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
            />
        </div>
    );
};

export default ListTranslations;
