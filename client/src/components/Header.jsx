import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Phone, Pencil, Check, X, Globe } from 'lucide-react';
import Error from '../pages/Error.jsx';
import Alert from './Alert.jsx';

const API_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const getSocialLabel = (url) => {
    try {
        const cleanUrl = url.startsWith('http') ? url : `https://${url}`;
        const hostname = new URL(cleanUrl).hostname.replace(/^www\./, '');
        if (hostname.includes('facebook') || hostname.includes('fb.')) return 'Facebook';
        if (hostname.includes('instagram')) return 'Instagram';
        if (hostname.includes('t.me') || hostname.includes('telegram')) return 'Telegram';
        if (hostname.includes('tiktok')) return 'TikTok';
        if (hostname.includes('youtube') || hostname.includes('youtu.be')) return 'YouTube';
        if (hostname.includes('x.com') || hostname.includes('twitter')) return 'X';
        if (hostname.includes('viber')) return 'Viber';
        const siteName = hostname.split('.')[0];
        return siteName.charAt(0).toUpperCase() + siteName.slice(1);
    } catch {
        return 'Website';
    }
};

const Header = ({ slug, isEditMode }) => {
    const fileInputRef = useRef(null);

    const [shopData, setShopData] = useState(null);
    const [error, setError] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        tag: '', location: '', phone: '', socialMedia: ''
    });
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [alertState, setAlertState] = useState({ type: 'error', error: null, message: '' });

    const clearAlert = () => setAlertState({ type: 'error', error: null, message: '' });

    const resetLogoSelection = () => {
        if (logoPreview) {
            URL.revokeObjectURL(logoPreview);
        }
        setLogoPreview('');
        setLogoFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    useEffect(() => {
        return () => {
            if (logoPreview) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);

    const getShopDetails = async () => {
        if (!API_URL) {
            console.error('Missing VITE_API_URL environment variable');
            setShopData(null);
            setError(true);
            return;
        }

        try {
            const response = await fetch(`${API_URL}/menu/${slug}`);
            const contentType = response.headers.get('content-type') || '';

            if (!contentType.includes('application/json')) {
                const text = await response.text();
                throw new Error(`Expected JSON from ${response.url}, got ${response.status}: ${text.slice(0, 80)}`);
            }

            const data = await response.json();
            const shop = data.result?.shop;

            if (!response.ok || !shop) {
                setShopData(null);
                setError(true);
                return;
            }

            setError(false);
            setShopData(shop);
        } catch (err) {
            setShopData(null);
            setError(true);
            console.error('Failed to fetch shop details', err);
        }
    };

    useEffect(() => {
        if (!slug) return;
        setError(false);
        setIsEditing(false);
        resetLogoSelection();
        getShopDetails();
    }, [slug]);

    const enterEditState = () => {
        if (!shopData) return;
        clearAlert();
        setFormData({
            tag: shopData.tag || '',
            location: shopData.location || '',
            phone: Array.isArray(shopData.phone) ? shopData.phone.join(',') : (shopData.phone || ''),
            socialMedia: Array.isArray(shopData.socialMedia) ? shopData.socialMedia.join(',') : (shopData.socialMedia || '')
        });
        setIsEditing(true);
    };

    const handleStartEditing = () => {
        enterEditState();
    };

    const handleLogoPencilClick = () => {
        if (!isEditing) {
            enterEditState();
        }
        fileInputRef.current?.click();
    };

    const handleLogoFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setAlertState({ type: 'warning', error: 'Please select a valid image file (PNG, JPG, WEBP).', message: '' });
            return;
        }

        if (logoPreview) {
            URL.revokeObjectURL(logoPreview);
        }
        setLogoFile(file);
        setLogoPreview(URL.createObjectURL(file));
        clearAlert();
    };

    const handleCancelEditing = () => {
        clearAlert();
        resetLogoSelection();
        setIsEditing(false);
    };

    const handleSaveAllChanges = async () => {
        if (!API_URL) {
            setAlertState({
                type: 'error',
                error: 'Missing VITE_API_URL',
                message: 'API URL is not configured for this build.',
            });
            return;
        }

        setIsSaving(true);
        clearAlert();
        try {
            const formattedPhones = formData.phone.split(',').map(num => num.trim()).filter(Boolean);
            const formattedSocials = formData.socialMedia.split(',').map(link => link.trim()).filter(Boolean);
            const token = localStorage.getItem('token');

            let requestBody;
            const headers = { ...(token ? { Authorization: `Bearer ${token}` } : {}) };

            if (logoFile) {
                const body = new FormData();
                body.append('tag', formData.tag);
                body.append('location', formData.location);
                body.append('phone', JSON.stringify(formattedPhones));
                body.append('socialMedia', JSON.stringify(formattedSocials));
                body.append('image', logoFile);
                requestBody = body;
            } else {
                headers['Content-Type'] = 'application/json';
                requestBody = JSON.stringify({
                    tag: formData.tag,
                    location: formData.location,
                    phone: formattedPhones,
                    socialMedia: formattedSocials,
                });
            }

            const response = await fetch(`${API_URL}/menu/${slug}/update-shop`, {
                method: 'PATCH',
                headers,
                body: requestBody,
            });

            const contentType = response.headers.get('content-type') || '';
            const data = contentType.includes('application/json') ? await response.json() : {};

            if (response.status === 401) {
                localStorage.removeItem('token');
                setAlertState({
                    type: 'warning',
                    error: 'Your admin session expired or is missing. Please log in again before saving shop changes.',
                    message: '',
                });
                return;
            }

            if (!response.ok || data.con === false) {
                setAlertState({
                    type: 'error',
                    error: data.msg || data.message || 'Could not save shop profile changes.',
                    message: '',
                });
                return;
            }

            await getShopDetails();
            resetLogoSelection();
            setIsEditing(false);
            setAlertState({
                type: 'success',
                error: null,
                message: 'Shop profile updated successfully!',
            });
        } catch (err) {
            console.error('Network error during shop update:', err);
            setAlertState({
                type: 'error',
                error: err,
                message: 'Network error while saving shop profile. Check your connection and try again.',
            });
        } finally {
            setIsSaving(false);
        }
    };

    if (error) {
        return (<Error error={error} />);
    }

    const savedLogoSrc = shopData?.image?.url?.trim() || (typeof shopData?.logo === 'string' && shopData.logo.trim()) || '';
    const logoSrc = logoPreview || savedLogoSrc;
    const shopInitial = shopData?.name?.trim()?.charAt(0)?.toUpperCase() || 'S';
    const socialLinks = Array.isArray(shopData?.socialMedia)
        ? shopData.socialMedia.filter(Boolean)
        : typeof shopData?.socialMedia === 'string' && shopData.socialMedia.trim()
            ? [shopData.socialMedia.trim()]
            : [];

    return (
        <header className="px-4 py-4 w-full mx-auto bg-white text-black border-b border-black">
            <Alert
                type={alertState.type}
                error={alertState.error}
                message={alertState.message}
                duration={alertState.type === 'success' ? 3000 : 0}
                onClose={clearAlert}
            />

            <nav className="flex items-center justify-between pb-3 border-b border-black">
                <div className="flex items-center gap-2">
                    <span className="font-mallo text-lg font-bold text-black tracking-wider">
                        {shopData ? shopData.name : 'Loading...'}
                    </span>
                </div>

                <div className="relative w-12 h-12 shrink-0">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-black bg-blue-600 text-white flex items-center justify-center font-bold text-lg">
                        {logoSrc ? (
                            <img src={logoSrc} alt={`${shopData?.name || 'Shop'} Logo`} className="w-full h-full object-cover" />
                        ) : (
                            <span>{shopInitial}</span>
                        )}
                    </div>

                    {isEditMode && (
                        <>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleLogoFileChange}
                                className="hidden"
                            />
                            <button
                                type="button"
                                title="Change Shop Logo"
                                className="absolute -bottom-1 -right-1 p-1 rounded-full bg-blue-600 hover:bg-blue-700 text-white border border-black transition-colors cursor-pointer"
                                onClick={handleLogoPencilClick}
                            >
                                <Pencil className="w-3 h-3" />
                            </button>
                        </>
                    )}
                </div>
            </nav>

            <section className="pt-4 text-center space-y-3">
                <div className="space-y-2">
                    <div className="flex items-center justify-center gap-2">
                        <h1 className="font-mallo text-2xl font-bold text-black tracking-widest">
                            {shopData?.name}
                        </h1>
                        {isEditMode && !isEditing && (
                            <button
                                type="button"
                                className="p-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors cursor-pointer"
                                title="Edit Shop Profile"
                                onClick={handleStartEditing}
                            >
                                <Pencil className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                    <div className="flex items-center justify-center gap-1.5">
                        {isEditing ? (
                            <input
                                type="text"
                                value={formData.tag}
                                className="text-sm text-black text-center px-3 py-1 bg-white border border-black rounded-lg focus:outline-none focus:border-blue-600 w-full max-w-md"
                                onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                            />
                        ) : (
                            <p className="text-sm text-black">
                                {shopData?.tag}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex justify-center">
                    <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-black bg-white py-2 px-4 rounded-lg border border-black">
                        <li className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            {isEditing ? (
                                <input
                                    type="text"
                                    className="text-xs px-2 py-1 bg-white text-black border border-black rounded-lg focus:outline-none focus:border-blue-600"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                />
                            ) : (
                                <span>{shopData?.location || 'Loading location...'}</span>
                            )}
                        </li>
                        <li className="flex items-center gap-2">
                            <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            {isEditing ? (
                                <input
                                    type="text"
                                    placeholder="e.g. https://facebook.com/..."
                                    className="text-xs px-2 py-1 bg-white text-black border border-black rounded-lg focus:outline-none focus:border-blue-600"
                                    value={formData.socialMedia}
                                    onChange={(e) => setFormData({ ...formData, socialMedia: e.target.value })}
                                />
                            ) : (
                                <div className="flex flex-wrap items-center gap-x-2">
                                    {socialLinks.length > 0 ? (
                                        socialLinks.map((link, idx) => (
                                            <a
                                                key={idx}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="hover:underline font-medium"
                                                href={link.startsWith('http') ? link : `https://${link}`}
                                            >
                                                {getSocialLabel(link)}{idx < socialLinks.length - 1 ? ',' : ''}
                                            </a>
                                        ))
                                    ) : (
                                        <span></span>
                                    )}
                                </div>
                            )}
                        </li>
                        <li className="flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            {isEditing ? (
                                <input
                                    type="text"
                                    placeholder="e.g. 09..., 09..."
                                    className="text-xs px-2 py-1 bg-white text-black border border-black rounded-lg focus:outline-none focus:border-blue-600"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            ) : (
                                <div className="flex flex-wrap items-center gap-x-2">
                                    {shopData?.phone?.map((num, idx) => (
                                        <a
                                            className="hover:underline font-medium text-blue-600"
                                            key={idx}
                                            href={`tel:${num}`}
                                        >
                                            {num}{idx < shopData.phone.length - 1 ? ',' : ''}
                                        </a>
                                    )) || 'Loading phone...'}
                                </div>
                            )}
                        </li>
                    </ul>
                </div>

                {isEditing && (
                    <div className="flex flex-col items-center gap-2 pt-2">
                        {logoFile && (
                            <span className="text-xs font-medium text-blue-600">
                                Selected new logo: {logoFile.name}
                            </span>
                        )}
                        <div className="flex items-center justify-center gap-2">
                            <button
                                type="button"
                                className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                                onClick={handleSaveAllChanges}
                                disabled={isSaving}
                            >
                                <Check className="w-3.5 h-3.5" /> {isSaving ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button
                                type="button"
                                disabled={isSaving}
                                className="flex items-center gap-1 bg-white hover:bg-black text-black hover:text-white border border-black px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                                onClick={handleCancelEditing}
                            >
                                <X className="w-3.5 h-3.5" /> Cancel
                            </button>
                        </div>
                    </div>
                )}
            </section>
        </header>
    );
};

export default Header;