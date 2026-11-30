import { Plus, X, Utensils, Trash2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import Previous from "./Previous";
import ScrollBack from "./ScrollBack";
import Loading from "./Loading";
import Alert from "./Alert.jsx";

const MenuItem = ({ submenu, isEditMode }) => {
    const { slug } = useParams();
    const inputRef = useRef(null);
    const [isLoading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [menuItems, setMenuItems] = useState([]);
    const [itemName, setItemName] = useState('');
    const [variants, setVariants] = useState([{ option: '', price: '' }]);
    const [selectedVariants, setSelectedVariants] = useState({});
    const [imgUrl, setImgUrl] = useState(null);
    const [imgFile, setImgFile] = useState(null);
    const [alertState, setAlertState] = useState({ type: 'error', error: null, message: '' });

    const API_URL = `http://${window.location.hostname}:3000`;

    const clearAlert = () => setAlertState({ type: 'error', error: null, message: '' });

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            setAlertState({
                type: 'warning',
                error: 'File is too large! Maximum limit is 5MB.',
                message: '',
            });
            e.target.value = '';
            return;
        }
        if (imgUrl && imgUrl.startsWith('blob:')) {
            URL.revokeObjectURL(imgUrl);
        }
        setImgFile(file);
        setImgUrl(URL.createObjectURL(file));
    };

    const handleAddVariantRow = () => {
        const hasEmptyOption = variants.some(v => !v.option.trim());
        if (hasEmptyOption) {
            setAlertState({
                type: 'warning',
                error: 'You already have a standard (blank) option. Please specify a name for additional options (e.g. Small, Large).',
                message: '',
            });
            return;
        }
        setVariants([...variants, { option: '', price: '' }]);
    };

    const handleRemoveVariantRow = (index) => {
        setVariants(variants.filter((_, i) => i !== index));
    };

    const handleVariantChange = (index, field, value) => {
        const updated = [...variants];
        if (field === 'option' && !value.trim()) {
            const alreadyHasEmpty = updated.some((v, i) => i !== index && !v.option.trim());
            if (alreadyHasEmpty) {
                setAlertState({
                    type: 'warning',
                    error: 'Only one standard option is allowed.',
                    message: '',
                });
                return;
            }
        }
        updated[index][field] = value;
        setVariants(updated);
    };

    const fetchMenuItems = async () => {
        if (!submenu) return;
        try {
            const response = await fetch(`${API_URL}/menu/${slug}/${encodeURIComponent(submenu)}`);
            const data = await response.json();
            if (response.ok && data.con) {
                setMenuItems(data.result || []);
                const initialSelected = {};
                (data.result || []).forEach(item => {
                    if (item.variants && item.variants.length > 0) {
                        initialSelected[item._id] = 0;
                    }
                });
                setSelectedVariants(initialSelected);
            } else {
                setAlertState({
                    type: 'error',
                    error: data.msg || data.message || 'Failed to load menu items.',
                    message: '',
                });
            }
        } catch (err) {
            console.error("Error fetching menu items:", err);
            setAlertState({
                type: 'error',
                error: err,
                message: 'Network error while loading menu items.',
            });
        }
    };

    useEffect(() => {
        fetchMenuItems();
    }, [slug, submenu]);

    useEffect(() => {
        if (isModalOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isModalOpen]);

    const resetModalForm = () => {
        if (imgUrl && imgUrl.startsWith('blob:')) {
            URL.revokeObjectURL(imgUrl);
        }
        setIsModalOpen(false);
        setItemName('');
        setVariants([{ option: '', price: '' }]);
        setImgUrl(null);
        setImgFile(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!itemName.trim() || variants.length === 0 || !submenu) {
            return;
        }
        for (const v of variants) {
            if (!v.price || Number(v.price) <= 0) {
                resetModalForm();
                setAlertState({
                    type: 'warning',
                    error: 'Please enter a valid price greater than 0 for all options.',
                    message: '',
                });
                return;
            }
        }

        clearAlert();
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('name', itemName.trim());
            formData.append('variants', JSON.stringify(variants));

            if (imgFile) {
                formData.append('image', imgFile);
            }

            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/menu/${slug}/${encodeURIComponent(submenu)}/create-menu`, {
                method: 'POST',
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: formData,
            });

            const data = await response.json();
            if (response.status === 401) {
                localStorage.removeItem('token');
                resetModalForm();
                setAlertState({
                    type: 'warning',
                    error: 'Your session expired or is missing. Please log in again!',
                    message: '',
                });
                return;
            }

            if (!response.ok || !data.con) {
                resetModalForm();
                setAlertState({
                    type: 'error',
                    error: data.msg || data.message || 'Failed to create menu item.',
                    message: '',
                });
                return;
            }

            setMenuItems(prev => [...prev, data.result]);
            setSelectedVariants(prev => ({ ...prev, [data.result._id]: 0 }));
            resetModalForm();
            setAlertState({
                type: 'success',
                error: null,
                message: 'Menu item created successfully!',
            });
        } catch (err) {
            console.error('Network error:', err);
            resetModalForm();
            setAlertState({
                type: 'error',
                error: err,
                message: 'Unable to connect to the server while creating menu item.',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (itemId) => {
        if (!window.confirm("Are you sure you want to delete this menu item?")) return;

        clearAlert();
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/menu/${slug}/${encodeURIComponent(submenu)}/delete-menu`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ id: itemId }),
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
                console.error('Error deleting menu item:', data);
                setAlertState({
                    type: 'error',
                    error: data.msg || data.message || 'Failed to delete menu item.',
                    message: '',
                });
                return;
            }
            setMenuItems(prev => prev.filter(item => item._id !== itemId));
            setAlertState({
                type: 'success',
                error: null,
                message: 'Menu item deleted successfully.',
            });
        } catch (err) {
            console.error('Network error during deletion:', err);
            setAlertState({
                type: 'error',
                error: err,
                message: 'Network error while deleting menu item.',
            });
        }
    };

    return (
        <div className="flex flex-col space-y-6 mt-4 mx-auto max-w-7xl px-4 py-2 bg-white text-black">
            <Alert
                type={alertState.type}
                error={alertState.error}
                message={alertState.message}
                duration={alertState.type === 'success' ? 3000 : 0}
                onClose={clearAlert}
            />

            <div className="flex items-center justify-between">
                <Previous />
            </div>

            {menuItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-black rounded-xl">
                    <div className="p-3 rounded-full mb-3 bg-blue-600 text-white">
                        <Utensils className="w-8 h-8" />
                    </div>
                    <p className="text-sm font-medium text-black">No menu items available.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {menuItems.map((item) => {
                        const activeVariantIndex = selectedVariants[item._id] ?? 0;
                        const currentVariant = item.variants?.[activeVariantIndex] || item.variants?.[0] || { price: item.price || 0, option: 'Standard' };
                        const hasMultipleVariants = item.variants && item.variants.length > 1;
                        const itemImageUrl = item.image?.url?.trim();

                        return (
                            <div key={item._id} className="group bg-white border border-black rounded-xl overflow-hidden hover:border-blue-600 transition-colors flex flex-col justify-between">
                                <div className="w-full h-52 overflow-hidden bg-black relative border-b border-black flex items-center justify-center">
                                    {itemImageUrl ? (
                                        <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" alt={item.name} src={itemImageUrl} />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-white gap-2">
                                            <Utensils className="w-10 h-10 text-blue-500" />
                                            <span className="text-xs font-medium">{item.name}</span>
                                        </div>
                                    )}

                                    {isEditMode && (
                                        <button type="button" onClick={() => handleDelete(item._id)}
                                                className="absolute top-3 right-3 bg-red-600 hover:bg-red-700 text-white border border-white p-2 rounded-lg cursor-pointer transition-colors" title="Delete menu item"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                    <div className="absolute bottom-3 right-3 bg-black px-3 py-1.5 rounded-lg border border-white">
                                        <span className="text-white font-bold text-xs sm:text-sm tracking-wide">
                                            {Number(currentVariant.price || 0).toFixed(0)} MMK
                                        </span>
                                    </div>
                                </div>

                                <div className="p-4 flex flex-row items-center justify-between bg-white text-black gap-2">
                                    <h4 className="font-bold sm:text-base line-clamp-1 tracking-wider text-black">
                                        {item.name}
                                    </h4>

                                    {hasMultipleVariants && (
                                        <div className="grid grid-cols-2 gap-2 shrink-0">
                                            {item.variants.map((v, idx) => (
                                                <button type="button" key={idx} onClick={() => setSelectedVariants(prev => ({ ...prev, [item._id]: idx }))}
                                                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${activeVariantIndex === idx ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-black border-black hover:bg-blue-600 hover:text-white hover:border-blue-600'}`}
                                                >
                                                    {v.option && v.option !== 'Standard' ? v.option : `Option ${idx + 1}`}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
            {isEditMode && (
                <div className="fixed bottom-2 left-0 right-0 z-40 p-4 bg-white border-t border-black flex justify-center">
                    <button type="button" className="w-full max-w-2xl flex justify-center items-center text-white bg-blue-600 hover:bg-blue-700 rounded-xl p-4 text-center font-semibold cursor-pointer transition-colors"
                            onClick={() => setIsModalOpen(true)}
                    >
                        <Plus className="mr-2 w-4 h-4" /> Add New Menu
                    </button>
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 flex items-start sm:items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white text-black p-6 rounded-xl w-full max-w-sm space-y-4 relative my-8 sm:my-0 border-2 border-black">
                        <div className="flex items-center justify-between border-b border-black pb-3">
                            <h3 className="text-sm font-bold flex items-center gap-2 text-black">
                                <Utensils className="w-4 h-4 text-blue-600" /> Add Menu
                            </h3>
                            <button type="button" className="p-1 bg-black text-white hover:bg-blue-600 rounded-lg transition-colors cursor-pointer"
                                    onClick={resetModalForm}>
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-black mb-1">Name</label>
                                <input ref={inputRef} type="text" placeholder="Enter Menu Name" required className="w-full px-3 py-2 bg-white text-black border border-black rounded-lg text-xs focus:outline-none focus:border-blue-600"
                                       value={itemName} onChange={(e) => setItemName(e.target.value)}
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-black">Options & Prices</label>
                                    <button type="button" className="text-blue-600 hover:text-blue-700 text-xs font-bold cursor-pointer"
                                            onClick={handleAddVariantRow}
                                    >
                                        + Add Option
                                    </button>
                                </div>

                                {variants.map((variant, index) => (
                                    <div key={index} className="flex items-center gap-1.5 mb-2">
                                        <input type="text" placeholder="Option (Leave blank for Standard)"
                                               value={variant.option} onChange={(e) => handleVariantChange(index, 'option', e.target.value)}
                                               className="flex-1 px-2.5 py-2 bg-white text-black border border-black rounded-lg text-xs focus:outline-none focus:border-blue-600"
                                        />
                                        <input type="number" step="1000" placeholder="Price" required
                                               value={variant.price} onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                                               className="w-24 px-2.5 py-2 bg-white text-black border border-black rounded-lg text-xs focus:outline-none focus:border-blue-600"
                                        />
                                        {variants.length > 1 && (
                                            <button type="button" className="p-1.5 bg-black text-white hover:bg-blue-600 rounded-lg cursor-pointer transition-colors"
                                                    onClick={() => handleRemoveVariantRow(index)}
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-black uppercase tracking-wide mb-2">Image</label>
                                <label
                                    className="border-2 border-dashed border-black rounded-xl p-6 hover:border-blue-600 transition-colors group cursor-pointer flex flex-col items-center justify-center space-y-1 bg-white text-black">
                                    {imgUrl ? (
                                        <img src={imgUrl} alt="Preview"
                                             className="w-full h-32 object-cover rounded-lg border border-black"/>
                                    ) : (
                                        <>
                                            <svg
                                                className="w-8 h-8 text-black group-hover:text-blue-600 transition-colors"
                                                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                      d="M12 4v16m8-8H4"/>
                                            </svg>
                                            <p className="text-sm font-medium text-black">Click to Upload Image</p>
                                            <p className="text-xs text-black">PNG, JPG up to 5MB</p>
                                        </>
                                    )}
                                    <input type="file" name="image" accept="image/jpeg, image/png, image/webp" className="hidden"
                                           onChange={handleFileChange}
                                    />
                                </label>
                            </div>

                            <div className="pt-2 flex items-center gap-2">
                                <button type="button" className="flex-1 py-2.5 bg-white hover:bg-black text-black hover:text-white border border-black font-medium rounded-lg text-xs transition-colors cursor-pointer"
                                        onClick={resetModalForm}>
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
            {isLoading && <Loading />}
            <ScrollBack />
        </div>
    );
};

export default MenuItem;