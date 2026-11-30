import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

const TYPE_STYLES = {
    error: {
        container: 'bg-red-600 text-white border-2 border-red',
        icon: AlertCircle,
        defaultTitle: 'Error',
        defaultMessage: 'Something went wrong. Please try again.',
    },
    success: {
        container: 'bg-green-600 text-white border-2 border-green',
        icon: CheckCircle2,
        defaultTitle: 'Success',
        defaultMessage: 'Action completed successfully.',
    },
    warning: {
        container: 'bg-yellow-400 text-black border-2 border-yellow-600',
        icon: AlertTriangle,
        defaultTitle: 'Warning',
        defaultMessage: 'Please check your input and try again.',
    },
    info: {
        container: 'bg-black text-white border-2 border-blue-600',
        icon: Info,
        defaultTitle: 'Notice',
        defaultMessage: 'Here is some information.',
    },
};

const extractErrorMessage = (error, fallback) => {
    if (!error) return fallback;
    if (typeof error === 'string') return error.trim() || fallback;
    if (error instanceof Error) return error.message || fallback;
    if (typeof error === 'object') {
        return error.msg || error.message || error.error || fallback;
    }
    return fallback;
};

const Alert = ({error = null, type = 'error', message = '', onClose, duration = 0,}) => {
    const resolvedType = TYPE_STYLES[type] ? type : 'error';
    const config = TYPE_STYLES[resolvedType];
    const IconComponent = config.icon;
    const hasContent = Boolean(error) || Boolean(message?.trim());

    useEffect(() => {
        if (!hasContent || !duration || duration <= 0 || typeof onClose !== 'function') {
            return;
        }
        const timer = setTimeout(() => {
            onClose();
        }, duration);
        return () => clearTimeout(timer);
    }, [hasContent, duration, onClose]);

    if (!hasContent) {
        return null;
    }

    const displayText = (typeof message === 'string' && message.trim()) || extractErrorMessage(error, config.defaultMessage);

    return (
        <div role="alert" aria-live="assertive" className="fixed top-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 pointer-events-none">
            <div className={`pointer-events-auto flex items-start justify-between gap-3 px-4 py-3 rounded-xl ${config.container}`}>
                <div className="flex items-start gap-2.5 min-w-0">
                    <IconComponent className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm leading-snug break-words">
                        <span className="font-bold mr-1.5">{config.defaultTitle}:</span>
                        <span>{displayText}</span>
                    </div>
                </div>

                {typeof onClose === 'function' && (
                    <button type="button" aria-label="Close alert" className="p-1 rounded-lg bg-black/20 hover:bg-black/40 text-current transition-colors shrink-0 cursor-pointer"
                            onClick={onClose}>
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>
        </div>
    );
};

export default Alert;