import React, { useState, useEffect, useRef } from "react";
import { Plus, X, FolderPlus, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Alert from "./Alert.jsx";

const SubCategory = ({ slug, isEditMode, selectedCategory }) => {
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [allSubCategories, setAllSubCategories] = useState([]);
    const [categories, setCategories] = useState([]);
    const [modalCategory, setModalCategory] = useState(selectedCategory || '');
    const [subCategoryName, setSubCategoryName] = useState('');
    const [alertState, setAlertState] = useState({ type: 'error', error: null, message: '' });

    const inputRef = useRef(null);
    const API_URL = `http://${window.location.hostname}:3000`;

    const clearAlert = () => setAlertState({ type: 'error', error: null, message: '' });

    const getSubCategory = async () => {
        try {
            const response = await fetch(`${API_URL}/menu/${slug}`, {
                method: "GET",
                headers: { "Content-Type": "application/json" },
            });
            const data = await response.json();

            if (!response.ok || !data.con) {
                setAlertState({
                    type: 'error',
                    error: data.msg || data.message || 'Failed to load subcategories.',
                    message: '',
                });
                return;
            }
            const fetchedSubs = data.result?.subCategory || [];
            const fetchedCats = data.result?.category || [];
            setAllSubCategories(fetchedSubs);
            setCategories(fetchedCats);
            if (!selectedCategory && fetchedCats.length > 0) {
                setModalCategory((prev) => prev || fetchedCats[0].name);
            }
        } catch (err) {
            setAlertState({
                type: 'error',
                error: err,
                message: 'Network error while loading subcategories.',
            });
        }
    };

    useEffect(() => {
        if (slug) {
            getSubCategory();
        }
    }, [slug]);

    useEffect(() => {
        if (selectedCategory) {
            setModalCategory(selectedCategory);
        } else if (categories.length > 0 && !modalCategory) {
            setModalCategory(categories[0].name);
        }
    }, [selectedCategory, categories, modalCategory]);

    useEffect(() => {
        if (isModalOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isModalOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const targetCategory = modalCategory || categories[0]?.name || '';
        if (!subCategoryName.trim() || !targetCategory) return;

        clearAlert();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/menu/${slug}/${encodeURIComponent(targetCategory)}/create-subCate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ name: subCategoryName.trim() }),
            });
            const data = await response.json();

            if (response.status === 401) {
                localStorage.removeItem('token');
                setIsModalOpen(false);
                setAlertState({
                    type: 'warning',
                    error: 'Your session expired or is missing. Please log in again!',
                    message: '',
                });
                return;
            }

            if (!response.ok || !data.con) {
                setIsModalOpen(false);
                setAlertState({
                    type: 'error',
                    error: data.msg || data.message || 'Could not create subcategory.',
                    message: '',
                });
                return;
            }

            setAllSubCategories(prev => [...prev, data.result]);
            setIsModalOpen(false);
            setSubCategoryName('');
            setAlertState({
                type: 'success',
                error: null,
                message: 'Subcategory created successfully!',
            });
        } catch (err) {
            console.error(err);
            setIsModalOpen(false);
            setAlertState({
                type: 'error',
                error: err,
                message: 'Network error while creating subcategory.',
            });
        }
    };

    const activeCatObj = categories.find(cat => cat.name === selectedCategory);
    const filteredSubCategories = allSubCategories.filter(
        sub => activeCatObj && sub.categoryId === activeCatObj._id
    );

    const handleSubMenu = async (submenu) => {
        if (!isEditMode) {
            navigate(`/menu/${slug}/${submenu}`);
            return;
        }
        navigate(`/menu/${slug}/${submenu}?mode#edit`);
    };

    const handleDelete = async (Id) => {
        if (!window.confirm("This will delete the category and all its menu items. Are you sure you want to delete this?")) return;

        clearAlert();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/menu/${slug}/delete-submenu`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ id: Id }),
            });

            const data = await response.json();

            if (response.status === 401) {
                localStorage.removeItem('token');
                setAlertState({
                    type: 'warning',
                    error: 'Your session expired or is missing. Please log in again!',
                    message: '',
                });
                return;
            }

            if (!response.ok || !data.con) {
                console.error('Error deleting sub category :', data);
                setAlertState({
                    type: 'error',
                    error: data.msg || data.message || 'Could not delete subcategory.',
                    message: '',
                });
                return;
            }
            setAllSubCategories(prev => prev.filter(item => item._id !== Id));
            setAlertState({
                type: 'success',
                error: null,
                message: 'Subcategory deleted successfully.',
            });
        } catch (err) {
            console.error('Network error during deletion:', err);
            setAlertState({
                type: 'error',
                error: err,
                message: 'Network error while deleting subcategory.',
            });
        }
    };

    return (
        <div className='flex flex-col space-y-4 mt-4 mx-4 p-4 bg-white text-black'>
            <Alert
                type={alertState.type}
                error={alertState.error}
                message={alertState.message}
                duration={alertState.type === 'success' ? 3000 : 0}
                onClose={clearAlert}
            />

            {filteredSubCategories.length === 0 ? (
                <div className='bg-white border border-black rounded-xl p-6 text-center text-black'>
                    There is no menu yet.
                </div>
            ) : (
                <div className='flex flex-wrap gap-2 items-center'>
                    {filteredSubCategories.map((sub) => (
                        <div key={sub._id} onClick={() => handleSubMenu(sub.name)}
                             className='relative w-full flex items-center justify-center bg-white text-black p-4 rounded-lg cursor-pointer hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors border border-black'
                        >
                            <span className="text-center font-medium">{sub.name}</span>
                            {isEditMode && (
                                <button type="button" className="absolute right-4 p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors cursor-pointer" title="Delete Subcategory"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(sub._id);
                                        }}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {isEditMode && (
                <div className='fixed bottom-2 left-0 right-0 z-40 p-4 bg-white border-t border-black flex justify-center'>
                    <button type="button" className='w-full max-w-2xl flex justify-center items-center text-white bg-blue-600 hover:bg-blue-700 rounded-xl p-4 text-center font-semibold cursor-pointer transition-colors'
                            onClick={() => {
                                getSubCategory();
                                setIsModalOpen(true);
                            }}
                    >
                        <Plus className='mr-2 w-4 h-4' /> Add Subcategory
                    </button>
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 flex items-start sm:items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white text-black p-6 rounded-xl w-full max-w-sm space-y-4 relative my-8 sm:my-0 border-2 border-black">
                        <div className="flex items-center justify-between border-b border-black pb-3">
                            <h3 className="text-sm font-bold flex items-center gap-2 text-black">
                                <FolderPlus className="w-4 h-4 text-blue-600" /> Add Subcategory
                            </h3>
                            <button type="button" className="p-1 bg-black text-white hover:bg-blue-600 rounded-lg transition-colors cursor-pointer"
                                    onClick={() => setIsModalOpen(false)}
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-black mb-1">Select Main Category</label>
                                <select value={modalCategory} onChange={(e) => setModalCategory(e.target.value)}
                                        className="w-full px-3 py-2 border border-black rounded-lg text-xs focus:outline-none focus:border-blue-600 bg-white text-black"
                                >
                                    {categories.map((cat) => (
                                        <option key={cat._id} value={cat.name}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-black mb-1">Subcategory Name</label>
                                <input ref={inputRef} type="text" placeholder="e.g. Soup Menu, Tea Series" required
                                       value={subCategoryName} onChange={(e) => setSubCategoryName(e.target.value)}
                                       className="w-full px-3 py-2 bg-white text-black border border-black rounded-lg text-xs focus:outline-none focus:border-blue-600"
                                />
                            </div>
                            <div className="pt-2 flex items-center gap-2">
                                <button type="button" className="flex-1 py-2.5 bg-white hover:bg-black text-black hover:text-white border border-black font-medium rounded-lg text-xs transition-colors cursor-pointer"
                                        onClick={() => setIsModalOpen(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-xs transition-colors cursor-pointer">
                                    Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubCategory;