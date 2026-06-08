import { useState, useEffect } from 'react';
import { Plus, Save, Close } from 'pixelarticons/react';
import styles from './CategoryModal.module.css';

interface CategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'income' | 'expense';
    initialData?: { name: string; emoji: string } | null;
    onSave: (data: { name: string; emoji: string; type: 'income' | 'expense' }) => void;
}

export default function CategoryModal({ isOpen, onClose, type, initialData, onSave }: CategoryModalProps) {
    const [emoji, setEmoji] = useState('');
    const [name, setName] = useState('');

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setEmoji(initialData.emoji || '');
                setName(initialData.name || '');
            } else {
                setEmoji('');
                setName('');
            }
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleSave = () => {
        if (!name.trim() || !emoji.trim()) {
            alert('Будь ласка, вкажіть назву та іконку.');
            return;
        }

        onSave({
            name: name.trim(),
            emoji: emoji.trim(),
            type
        });
        onClose();
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <span className={styles.modalTitle}>
                        <Plus /> {initialData ? 'Редагувати категорію' : 'Нова категорія'}
                    </span>
                    <button className={styles.modalClose} onClick={onClose}>
                        <Close />
                    </button>
                </div>
                
                <div className={styles.modalBody}>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>ІКОНКА</label>
                        <input 
                            className={`${styles.pixelInput} ${styles.emojiInput}`} 
                            type="text" 
                            placeholder="🎯" 
                            maxLength={2} 
                            value={emoji}
                            onChange={(e) => setEmoji(e.target.value)}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>НАЗВА КАТЕГОРІЇ</label>
                        <input 
                            className={styles.pixelInput} 
                            type="text" 
                            placeholder="Наприклад: Кава"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                </div>

                <div className={styles.modalFooter}>
                    <button 
                        className={styles.pixelButton} 
                        style={{ background: 'var(--bg3)' }} 
                        onClick={onClose}
                    >
                        Скасувати
                    </button>
                    <button 
                        className={`${styles.pixelButton} ${styles.pixelButtonGreen}`} 
                        onClick={handleSave}
                    >
                        <Save /> Зберегти
                    </button>
                </div>
            </div>
        </div>
    );
}
