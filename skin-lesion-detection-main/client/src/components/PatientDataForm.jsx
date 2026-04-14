import React, { useState, useRef } from 'react';

const INITIAL_DATA = {
    // Binary / Categorical
    smoke: "False", drink: "False", pesticide: "False",
    skin_cancer_history: "False", cancer_history: "False",
    has_piped_water: "True", has_sewage_system: "True",
    itch: "False", grew: "False", hurt: "False", changed: "False", bleed: "False",
    biopsed: "False", elevation: "False",
    gender: "FEMALE", region: "ARM", fitspatrick: "1",
    background_father: "BRAZIL", background_mother: "BRAZIL",

    // Numerical
    age: "", diameter_1: "", diameter_2: "",
};

// Background/Ancestry options based on dataset
const BACKGROUND_OPTIONS = [
    { value: "BRAZIL", label: "Brazil" },
    { value: "GERMANY", label: "Germany" },
    { value: "ITALY", label: "Italy" },
    { value: "NETHERLANDS", label: "Netherlands" },
    { value: "POLAND", label: "Poland" },
    { value: "PORTUGAL", label: "Portugal" },
    { value: "SPAIN", label: "Spain" },
    { value: "JAPAN", label: "Japan" },
    { value: "PPIAP", label: "PPIAP (Indigenous)" },
    { value: "UNK", label: "Unknown" },
];

// Icons
const Icons = {
    Upload: () => (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
    ),
    Image: () => (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
        </svg>
    ),
    User: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
    ),
    Target: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" />
        </svg>
    ),
    Activity: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
    ),
    CheckCircle: () => (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    ),
    Sparkles: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
        </svg>
    )
};

const TOGGLE_OPTIONS = [
    ["smoke", "Smokes"],
    ["drink", "Drinks Alcohol"],
    ["pesticide", "Pesticide Exposure"],
    ["skin_cancer_history", "Family Skin Cancer"],
    ["cancer_history", "Family Cancer"],
    ["has_piped_water", "Piped Water"],
    ["has_sewage_system", "Sewage Access"],
    ["itch", "Itching"],
    ["grew", "Grew Recently"],
    ["hurt", "Painful"],
    ["changed", "Changed Appearance"],
    ["bleed", "Bleeding"],
    ["biopsed", "Previously Biopsied"],
    ["elevation", "Raised/Elevated"]
];

const REGION_OPTIONS = [
    { value: "ARM", label: "Arm" },
    { value: "NECK", label: "Neck" },
    { value: "FACE", label: "Face" },
    { value: "HAND", label: "Hand" },
    { value: "FOREARM", label: "Forearm" },
    { value: "CHEST", label: "Chest" },
    { value: "NOSE", label: "Nose" },
    { value: "THIGH", label: "Thigh" },
    { value: "SCALP", label: "Scalp" },
    { value: "EAR", label: "Ear" },
    { value: "BACK", label: "Back" },
    { value: "FOOT", label: "Foot" },
    { value: "ABDOMEN", label: "Abdomen" },
    { value: "LIP", label: "Lip" }
];

const PatientDataForm = ({ onSubmit, loading }) => {
    const [formData, setFormData] = useState(INITIAL_DATA);
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleToggle = (key) => {
        setFormData(prev => ({
            ...prev,
            [key]: prev[key] === "True" ? "False" : "True"
        }));
    };

    const handleImageChange = (file) => {
        if (file && file.type.startsWith('image/')) {
            setImage(file);
            const reader = new FileReader();
            reader.onload = (e) => setImagePreview(e.target.result);
            reader.readAsDataURL(file);
        }
    };

    const handleFileInput = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleImageChange(e.target.files[0]);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleImageChange(e.dataTransfer.files[0]);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = () => {
        setDragOver(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('data', JSON.stringify(formData));
        if (image) {
            data.append('image', image);
        }
        onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="card-body">
                {/* Upload Section */}
                <div className="section">
                    <div className="section-header">
                        <div className="section-icon">
                            <Icons.Image />
                        </div>
                        <div>
                            <h3 className="section-title">Lesion Image</h3>
                            <p className="section-subtitle">Upload a clear photo of the skin lesion</p>
                        </div>
                    </div>

                    <div
                        className={`upload-area ${image ? 'has-file' : ''} ${dragOver ? 'dragover' : ''}`}
                        onClick={() => fileInputRef.current?.click()}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            className="upload-input"
                            onChange={handleFileInput}
                            accept="image/*"
                            style={{ display: 'none' }}
                        />

                        <div className="upload-icon">
                            <Icons.Upload />
                        </div>

                        {!image ? (
                            <>
                                <div className="upload-title">Drop image here or click to upload</div>
                                <div className="upload-subtitle">Supports JPG, PNG, HEIC up to 10MB</div>
                            </>
                        ) : (
                            <>
                                <div className="upload-title" style={{ color: 'var(--color-success)' }}>
                                    Image uploaded successfully
                                </div>
                                <div className="upload-filename">
                                    <Icons.CheckCircle />
                                    {image.name}
                                </div>
                            </>
                        )}
                    </div>

                    {imagePreview && (
                        <div className="image-preview">
                            <img src={imagePreview} alt="Lesion preview" />
                        </div>
                    )}
                </div>

                {/* Patient Information */}
                <div className="section">
                    <div className="section-header">
                        <div className="section-icon">
                            <Icons.User />
                        </div>
                        <div>
                            <h3 className="section-title">Patient Information</h3>
                            <p className="section-subtitle">Basic demographic details</p>
                        </div>
                    </div>

                    <div className="form-grid form-grid-3">
                        <div className="form-group">
                            <label className="form-label">Age</label>
                            <input
                                type="number"
                                name="age"
                                value={formData.age}
                                onChange={handleChange}
                                placeholder="Enter age"
                                className="form-input"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Gender</label>
                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className="form-select"
                            >
                                <option value="FEMALE">Female</option>
                                <option value="MALE">Male</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Fitzpatrick Scale (1-6)</label>
                            <input
                                type="number"
                                name="fitspatrick"
                                value={formData.fitspatrick}
                                onChange={handleChange}
                                min="1"
                                max="6"
                                className="form-input"
                            />
                        </div>
                    </div>

                    <div className="form-grid form-grid-2" style={{ marginTop: '1.5rem' }}>
                        <div className="form-group">
                            <label className="form-label">Father's Background</label>
                            <select
                                name="background_father"
                                value={formData.background_father}
                                onChange={handleChange}
                                className="form-select"
                            >
                                {BACKGROUND_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Mother's Background</label>
                            <select
                                name="background_mother"
                                value={formData.background_mother}
                                onChange={handleChange}
                                className="form-select"
                            >
                                {BACKGROUND_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Lesion Details */}
                <div className="section">
                    <div className="section-header">
                        <div className="section-icon">
                            <Icons.Target />
                        </div>
                        <div>
                            <h3 className="section-title">Lesion Details</h3>
                            <p className="section-subtitle">Physical characteristics of the lesion</p>
                        </div>
                    </div>

                    <div className="form-grid form-grid-2">
                        <div className="form-group">
                            <label className="form-label">Diameter 1 (mm)</label>
                            <input
                                type="number"
                                step="0.1"
                                name="diameter_1"
                                value={formData.diameter_1}
                                onChange={handleChange}
                                placeholder="e.g., 5.0"
                                className="form-input"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Diameter 2 (mm)</label>
                            <input
                                type="number"
                                step="0.1"
                                name="diameter_2"
                                value={formData.diameter_2}
                                onChange={handleChange}
                                placeholder="e.g., 4.5"
                                className="form-input"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Body Region</label>
                            <select
                                name="region"
                                value={formData.region}
                                onChange={handleChange}
                                className="form-select"
                            >
                                {REGION_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* History & Symptoms */}
                <div className="section">
                    <div className="section-header">
                        <div className="section-icon">
                            <Icons.Activity />
                        </div>
                        <div>
                            <h3 className="section-title">History & Symptoms</h3>
                            <p className="section-subtitle">Toggle applicable conditions</p>
                        </div>
                    </div>

                    <div className="toggle-grid">
                        {TOGGLE_OPTIONS.map(([key, label]) => (
                            <div
                                key={key}
                                className={`toggle-item ${formData[key] === "True" ? 'active' : ''}`}
                                onClick={() => handleToggle(key)}
                            >
                                <div className="toggle-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={formData[key] === "True"}
                                        onChange={() => handleToggle(key)}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                    <span className="toggle-slider"></span>
                                </div>
                                <span className="toggle-label">{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Submit Button */}
            <div className="form-footer">
                <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary btn-lg"
                >
                    {loading ? (
                        <>
                            <span className="spinner"></span>
                            Analyzing...
                        </>
                    ) : (
                        <>
                            <Icons.Sparkles />
                            Analyze Lesion
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default PatientDataForm;
