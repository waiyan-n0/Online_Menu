import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Store, PlusCircle, Save, Plus, Trash2, Image as ImageIcon, ArrowLeft, Copy, Check, ExternalLink, Download, QrCode, ShieldCheck } from "lucide-react";

const CreateShop = () => {
    const locationState = useLocation();
    const navigate = useNavigate();
    const editingShop = locationState.state?.shopData || null;
    const isEditing = Boolean(editingShop);

    const [activeSlug, setActiveSlug] = useState(editingShop?.slug || '');
    const [shopName, setShopName] = useState(editingShop?.name || editingShop?.shopName || '');
    const [slug, setSlug] = useState(editingShop?.slug || '');
    const [tag, setTag] = useState(editingShop?.tag || '');
    const [location, setLocation] = useState(editingShop?.location || '');
    const [phones, setPhones] = useState(
        Array.isArray(editingShop?.phone) && editingShop.phone.length > 0
            ? editingShop.phone
            : Array.isArray(editingShop?.phones) && editingShop.phones.length > 0
                ? editingShop.phones
                : ['']
    );
    const [socials, setSocials] = useState(
        Array.isArray(editingShop?.socialMedia) && editingShop.socialMedia.length > 0
            ? editingShop.socialMedia.map((item) => (typeof item === 'string' ? item : item?.url || ''))
            : Array.isArray(editingShop?.socials) && editingShop.socials.length > 0
                ? editingShop.socials.map((item) => (typeof item === 'string' ? item : item?.url || ''))
                : ['']
    );
    const [logoFile, setLogoFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(
        editingShop?.image?.url?.trim() || (typeof editingShop?.logo === 'string' ? editingShop.logo.trim() : '') || null
    );
    const [email, setEmail] = useState(
        editingShop?.adminUsername || editingShop?.adminEmail || editingShop?.email || editingShop?.username || ''
    );
    const [password, setPassword] = useState('');
    const [generatedLinks, setGeneratedLinks] = useState(null);
    const [copiedKey, setCopiedKey] = useState(null);
    const [statusMessage, setStatusMessage] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const API_URL = import.meta.env.VITE_API_BASE_URL;

    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
            setLogoFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handlePhoneChange = (index, value) => {
        const newPhones = [...phones];
        newPhones[index] = value;
        setPhones(newPhones);
    };

    const addPhoneField = () => {
        setPhones([...phones, '']);
    };

    const removePhoneField = (index) => {
        setPhones(phones.filter((_, i) => i !== index));
    };

    const handleSocialChange = (index, value) => {
        const newSocials = [...socials];
        newSocials[index] = value;
        setSocials(newSocials);
    };

    const addSocialField = () => {
        setSocials([...socials, '']);
    };

    const removeSocialField = (index) => {
        setSocials(socials.filter((_, i) => i !== index));
    };

    const handleCopy = async (text, key) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedKey(key);
            setTimeout(() => setCopiedKey(null), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleDownloadQR = async (qrUrl, shopSlug) => {
        try {
            const res = await fetch(qrUrl);
            const blob = await res.blob();
            const blobUrl = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = `${shopSlug || 'shop'}-menu-qr.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(blobUrl);
        } catch (err) {
            console.error('Failed to download QR:', err);
        }
    };

    const buildShopLinks = (targetSlug, targetName) => {
        const origin = window.location.origin;
        const menuUrl = `${origin}/menu/${targetSlug}`;
        const adminUrl = `${origin}/menu/login`;
        const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(menuUrl)}`;

        return {
            name: targetName,
            slug: targetSlug,
            menuUrl,
            adminUrl,
            qrImageUrl,
        };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatusMessage(null);
        setIsSubmitting(true);

        const cleanedName = shopName.trim();
        const cleanedSlug = slug.trim().toLowerCase().replace(/\s+/g, '-');
        const cleanedPhones = phones.map((p) => p.trim()).filter(Boolean);
        const cleanedSocials = socials.map((s) => s.trim()).filter(Boolean);
        const cleanedEmail = email.trim();
        const token = localStorage.getItem('adminToken');

        try {
            if (isEditing) {
                const targetSlug = activeSlug || editingShop.slug;
                const formData = new FormData();

                if (cleanedName) formData.append('name', cleanedName);
                if (cleanedSlug) formData.append('slug', cleanedSlug);
                formData.append('tag', tag.trim());
                formData.append('location', location.trim());
                formData.append('phone', JSON.stringify(cleanedPhones));
                formData.append('socialMedia', JSON.stringify(cleanedSocials));

                if (cleanedEmail) {
                    formData.append('adminUsername', cleanedEmail);
                    formData.append('adminEmail', cleanedEmail);
                    formData.append('email', cleanedEmail);
                }

                if (password) {
                    formData.append('adminPassword', password);
                }

                if (logoFile) {
                    formData.append('image', logoFile);
                }

                const response = await fetch(`${API_URL}/menu/${targetSlug}/update-shop`, {
                    method: 'PATCH',
                    headers: {
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                    body: formData,
                });

                const data = await response.json();
                if (!response.ok || data.con === false) {
                    setStatusMessage({
                        type: 'error',
                        text: data.msg || data.message || 'Error updating shop!',
                    });
                    return;
                }

                const finalSlug = data.result?.slug || cleanedSlug || targetSlug;
                const finalName = data.result?.name || cleanedName || editingShop.name;

                setActiveSlug(finalSlug);
                setSlug(finalSlug);
                setShopName(finalName);
                setLogoFile(null);
                if (data.result?.image?.url) {
                    setPreviewUrl(data.result.image.url);
                }

                setGeneratedLinks(buildShopLinks(finalSlug, finalName));
                setStatusMessage({
                    type: 'success',
                    text: data.msg || data.message || 'Shop updated successfully!',
                });
            } else {
                const formData = new FormData();
                formData.append('shopName', cleanedName);
                formData.append('name', cleanedName);
                formData.append('slug', cleanedSlug);
                formData.append('tag', tag.trim());
                formData.append('location', location.trim());
                formData.append('email', cleanedEmail);
                formData.append('adminEmail', cleanedEmail);
                formData.append('adminUsername', cleanedEmail);
                formData.append('password', password);

                cleanedPhones.forEach((num) => formData.append('phones', num));
                cleanedSocials.forEach((link) => formData.append('socials', link));

                if (logoFile) {
                    formData.append('image', logoFile);
                }

                const response = await fetch(`${API_URL}/admin/shops/register`, {
                    method: 'POST',
                    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                    body: formData,
                });

                const data = await response.json();
                if (!response.ok || data.con === false) {
                    setStatusMessage({
                        type: 'error',
                        text: data.msg || data.message || 'Error creating shop!',
                    });
                    return;
                }

                const createdSlug = data.result?.slug || cleanedSlug;
                const createdName = data.result?.name || cleanedName;
                setGeneratedLinks(buildShopLinks(createdSlug, createdName));
                setStatusMessage({
                    type: 'success',
                    text: data.msg || data.message || `New shop (${createdName}) created successfully!`,
                });
            }
        } catch (err) {
            console.log(err);
            setStatusMessage({
                type: 'error',
                text: isEditing ? 'Network error updating shop.' : 'Network error creating shop.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-8 bg-white min-h-screen text-black space-y-6">
            <div className="bg-white p-6 rounded-xl border border-black space-y-6">
                <div className="flex items-center justify-between gap-3 border-b border-black pb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-600 text-white rounded-lg">
                            <Store className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-black">
                                {isEditing ? `Edit Shop: ${shopName || editingShop.name || editingShop.shopName}` : 'Create New Restaurant'}
                            </h1>
                            <p className="text-xs text-black">
                                {isEditing ? 'Update the shop profile details and save changes.' : 'Fill in the details to generate a custom shop profile.'}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-black text-xs font-semibold text-black hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors cursor-pointer"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back
                    </button>
                </div>

                {statusMessage && (
                    <div className={`p-3 rounded-lg text-xs font-semibold border ${statusMessage.type === 'success' ? 'bg-blue-600 text-white border-black' : 'bg-red-600 text-white border-black'}`}>
                        {statusMessage.text}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-black mb-1">Restaurant Name</label>
                            <input
                                type="text"
                                value={shopName}
                                placeholder="Enter Name"
                                className="w-full px-3 py-2 bg-white text-black border border-black rounded-lg text-sm focus:outline-none focus:border-blue-600"
                                required
                                onChange={(e) => setShopName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-black mb-1">Slug (menu/example.com)</label>
                            <input
                                type="text"
                                value={slug}
                                placeholder="e.g. Enter domain name"
                                className="w-full px-3 py-2 bg-white text-black border border-black rounded-lg text-sm focus:outline-none focus:border-blue-600"
                                required
                                onChange={(e) => setSlug(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-black mb-1">Tagline</label>
                            <input
                                placeholder="e.g. Best Food in Town"
                                className="w-full px-3 py-2 bg-white text-black border border-black rounded-lg text-sm focus:outline-none focus:border-blue-600"
                                type="text"
                                value={tag}
                                onChange={(e) => setTag(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-black mb-1">Location</label>
                            <input
                                type="text"
                                value={location}
                                placeholder="e.g. Main Street"
                                className="w-full px-3 py-2 bg-white text-black border border-black rounded-lg text-sm focus:outline-none focus:border-blue-600"
                                onChange={(e) => setLocation(e.target.value)}
                            />
                        </div>

                        <div className="sm:col-span-2 space-y-2">
                            <label className="block text-xs font-semibold text-black">Phone Number(s)</label>
                            {phones.map((phone, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={phone}
                                        placeholder="09123456789"
                                        className="flex-1 px-3 py-2 bg-white text-black border border-black rounded-lg text-sm focus:outline-none focus:border-blue-600"
                                        onChange={(e) => handlePhoneChange(index, e.target.value)}
                                    />
                                    <div className="flex items-center gap-1 w-20 justify-end">
                                        {phones.length > 1 && (
                                            <button
                                                type="button"
                                                className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
                                                onClick={() => removePhoneField(index)}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                        {index === phones.length - 1 && (
                                            <button
                                                type="button"
                                                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                                                onClick={addPhoneField}
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="sm:col-span-2 space-y-2">
                            <label className="block text-xs font-semibold text-black">Shop Logo (Image File)</label>
                            <div className="flex items-center gap-4 border border-black p-3 rounded-lg bg-white">
                                <div className="w-16 h-16 rounded-lg border border-black bg-white flex items-center justify-center overflow-hidden shrink-0">
                                    {previewUrl ? (
                                        <img src={previewUrl} alt="Logo Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <ImageIcon className="w-6 h-6 text-black" />
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="w-full text-xs text-black file:mr-4 file:py-2 file:px-3 file:rounded-lg file:border file:border-black file:text-xs file:font-semibold file:bg-white file:text-black hover:file:bg-blue-600 hover:file:text-white hover:file:border-blue-600 focus:outline-none cursor-pointer"
                                    onChange={handleLogoChange}
                                />
                            </div>
                        </div>

                        <div className="sm:col-span-2 space-y-2">
                            <label className="block text-xs font-semibold text-black">Social Media Links</label>
                            {socials.map((social, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        value={social}
                                        placeholder="https://facebook.com/..."
                                        className="flex-1 px-3 py-2 bg-white text-black border border-black rounded-lg text-sm focus:outline-none focus:border-blue-600"
                                        onChange={(e) => handleSocialChange(index, e.target.value)}
                                    />
                                    <div className="flex items-center gap-1 w-20 justify-end">
                                        {socials.length > 1 && (
                                            <button
                                                type="button"
                                                className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
                                                onClick={() => removeSocialField(index)}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                        {index === socials.length - 1 && (
                                            <button
                                                type="button"
                                                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                                                onClick={addSocialField}
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-black mb-1">Email</label>
                            <input
                                type="email"
                                value={email}
                                autoComplete="email"
                                placeholder="shop@gmail.com"
                                className="w-full px-3 py-2 bg-white text-black border border-black rounded-lg text-sm focus:outline-none focus:border-blue-600"
                                required={!isEditing}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-black mb-1">
                                Password {isEditing && <span className="font-normal">(leave blank to keep current)</span>}
                            </label>
                            <input
                                type="password"
                                value={password}
                                autoComplete="new-password"
                                placeholder="••••••••"
                                className="w-full px-3 py-2 bg-white text-black border border-black rounded-lg text-sm focus:outline-none focus:border-blue-600"
                                required={!isEditing}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-lg text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                        {isEditing ? (
                            <>
                                <Save className="w-4 h-4" />
                                {isSubmitting ? 'Saving Changes...' : 'Save Changes'}
                            </>
                        ) : (
                            <>
                                <PlusCircle className="w-4 h-4" />
                                {isSubmitting ? 'Creating...' : 'Create'}
                            </>
                        )}
                    </button>
                </form>
            </div>

            {generatedLinks && (
                <div className="bg-white p-6 rounded-xl border-2 border-blue-600 space-y-5">
                    <div className="flex items-center justify-between border-b border-black pb-3">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 bg-blue-600 text-white rounded-lg">
                                <QrCode className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-black">
                                    {generatedLinks.name} — Ready to Share
                                </h2>
                                <p className="text-xs text-black">
                                    Customer menu link, shop admin login link, and printable QR code.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                        <div className="sm:col-span-5 flex flex-col items-center justify-center p-4 border border-black rounded-xl bg-white space-y-3">
                            <img
                                src={generatedLinks.qrImageUrl}
                                alt={`QR Code for ${generatedLinks.name}`}
                                className="w-44 h-44 object-contain border border-black rounded-lg p-1 bg-white"
                            />
                            <button
                                type="button"
                                className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                onClick={() => handleDownloadQR(generatedLinks.qrImageUrl, generatedLinks.slug)}
                            >
                                <Download className="w-3.5 h-3.5" />
                                Download QR PNG
                            </button>
                        </div>

                        <div className="sm:col-span-7 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-black flex items-center gap-1.5">
                                    <Store className="w-3.5 h-3.5 text-blue-600" />
                                    Customer Menu Link
                                </label>
                                <div className="flex items-center gap-1.5">
                                    <input
                                        type="text"
                                        readOnly
                                        value={generatedLinks.menuUrl}
                                        className="flex-1 px-2.5 py-2 text-xs font-mono bg-white text-black border border-black rounded-lg focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        title="Copy Menu Link"
                                        className="p-2 rounded-lg border border-black bg-white text-black hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors cursor-pointer"
                                        onClick={() => handleCopy(generatedLinks.menuUrl, 'menu')}
                                    >
                                        {copiedKey === 'menu' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                    <a
                                        href={generatedLinks.menuUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        title="Open Menu"
                                        className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-black flex items-center gap-1.5">
                                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                                    Menu Admin Login Link
                                </label>
                                <div className="flex items-center gap-1.5">
                                    <input
                                        type="text"
                                        readOnly
                                        value={generatedLinks.adminUrl}
                                        className="flex-1 px-2.5 py-2 text-xs font-mono bg-white text-black border border-black rounded-lg focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        title="Copy Admin Link"
                                        className="p-2 rounded-lg border border-black bg-white text-black hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors cursor-pointer"
                                        onClick={() => handleCopy(generatedLinks.adminUrl, 'admin')}
                                    >
                                        {copiedKey === 'admin' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                    <a
                                        href={generatedLinks.adminUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        title="Open Admin Login"
                                        className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                </div>
                            </div>

                            {email && (
                                <div className="p-2.5 rounded-lg border border-black text-xs text-black">
                                    Admin Email: <span className="font-mono font-bold text-blue-600">{email}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CreateShop;