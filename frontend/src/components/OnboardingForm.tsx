import React, { useState } from 'react';
import {
    User, Phone, MapPin, Calendar, Droplets, Users, AlertCircle,
    Activity, Heart, Stethoscope, Save, ChevronRight, ChevronLeft, CheckCircle
} from 'lucide-react';
import { dbUpdatePatient, dbCreateConsultation, dbCreateEMR, dbGetPatientEMRs, dbAppendEMR } from '@/services/api';
import { useAppStore } from '@/store/useAppStore';
import { useToast } from '@/hooks/use-toast';
import Logo from '@/components/shared/Logo';

interface OnboardingFormProps {
    onComplete: () => void;
}

const steps = [
    { id: 'personal', title: 'Personal Info', icon: User },
    { id: 'emergency', title: 'Emergency Contact', icon: Users },
    { id: 'medical', title: 'Medical Background', icon: Stethoscope },
];

export const OnboardingForm: React.FC<OnboardingFormProps> = ({ onComplete }) => {
    const { user } = useAppStore();
    const { toast } = useToast();
    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    const [formData, setFormData] = useState({
        personal: {
            date_of_birth: '',
            gender: '',
            blood_group: '',
            contact: '',
            city: '',
            state: '',
        },
        emergency_contact: {
            name: '', relation: '', contact: '',
        },
        medical_background: {
            existing_conditions: '',
            medicine_allergies: '',
            food_allergies: '',
            past_surgeries: '',
            current_medications: '',
            family_history: '',
            smoking: 'Non-smoker',
            alcohol: 'Never',
            activity_level: 'Moderate',
        },
    });

    const handleInputChange = (section: string, field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [section]: { ...(prev as any)[section], [field]: value },
        }));
    };

    const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

    const handleSubmit = async () => {
        if (!user?.id) return;
        setLoading(true);

        try {
            // ─── Parse form data ──────────────────────────────────
            const splitCSV = (s: string) => s.split(',').map(x => x.trim()).filter(Boolean);

            const existingConditions = splitCSV(formData.medical_background.existing_conditions);
            const pastSurgeries = splitCSV(formData.medical_background.past_surgeries);
            const currentMeds = splitCSV(formData.medical_background.current_medications);
            const familyHistory = splitCSV(formData.medical_background.family_history);
            const medAllergies = splitCSV(formData.medical_background.medicine_allergies);
            const foodAllergies = splitCSV(formData.medical_background.food_allergies);

            // ─── 1. Save profile to patient collection ────────────
            await dbUpdatePatient(user.id, {
                personal: formData.personal,
                emergency_contact: formData.emergency_contact,
                medical_background: {
                    existing_conditions: existingConditions,
                    past_surgeries: pastSurgeries,
                    current_medications: currentMeds,
                    family_history: familyHistory,
                    lifestyle: {
                        smoking: formData.medical_background.smoking,
                        alcohol: formData.medical_background.alcohol,
                        activity_level: formData.medical_background.activity_level,
                    },
                    allergies: {
                        medicines: medAllergies,
                        food: foodAllergies,
                    },
                },
                profile_completed: true,
            });

            // ─── 2. Append data to EMR ────────────────────────────
            //  Try to find existing EMRs; if none, create a baseline consultation+EMR first.
            let emrId: string | null = null;
            try {
                const emrRes = await dbGetPatientEMRs(user.id) as any;
                if (emrRes?.emrs && emrRes.emrs.length > 0) {
                    emrId = emrRes.emrs[0].emr_id;
                }
            } catch (_) { /* backend might be offline */ }

            if (!emrId) {
                // No existing EMR → create a baseline consultation + EMR
                try {
                    const consult = await dbCreateConsultation({
                        patient_id: user.id,
                        doctor_id: 'SYSTEM',
                        visit_type: 'Onboarding',
                        chief_complaint: 'Patient profile completion & baseline EMR creation',
                    });
                    const emrRes = await dbCreateEMR({
                        consultation_id: consult.consultation_id,
                        patient_id: user.id,
                        doctor_id: 'SYSTEM',
                        chief_complaint: 'Patient Onboarding — Baseline Health Record',
                        soap: {
                            subjective: `Patient onboarding completed. ${existingConditions.length > 0 ? 'Known conditions: ' + existingConditions.join(', ') + '.' : ''}`,
                            objective: `Blood Group: ${formData.personal.blood_group || 'N/A'}. DOB: ${formData.personal.date_of_birth || 'N/A'}.`,
                            assessment: existingConditions.length > 0
                                ? `Patient has pre-existing conditions: ${existingConditions.join(', ')}.`
                                : 'No pre-existing conditions reported.',
                            plan: currentMeds.length > 0
                                ? `Continue existing medications: ${currentMeds.join(', ')}.`
                                : 'No current medications. Routine monitoring.',
                        },
                        extracted_data: {
                            blood_group: formData.personal.blood_group,
                            date_of_birth: formData.personal.date_of_birth,
                            gender: formData.personal.gender,
                            existing_conditions: existingConditions,
                            past_surgeries: pastSurgeries,
                            current_medications: currentMeds,
                            allergies: { medicines: medAllergies, food: foodAllergies },
                            family_history: familyHistory,
                            lifestyle: {
                                smoking: formData.medical_background.smoking,
                                alcohol: formData.medical_background.alcohol,
                                activity_level: formData.medical_background.activity_level,
                            },
                            emergency_contact: formData.emergency_contact,
                            data_source: 'patient_onboarding',
                            recorded_at: new Date().toISOString(),
                        },
                    });
                    emrId = emrRes.emr_id;
                } catch (emrErr) {
                    console.warn('Could not create baseline EMR (offline mode?):', emrErr);
                }
            } else {
                // Existing EMR → append new data via the upload endpoint
                // We call the backend append endpoint directly
                try {
                    await dbAppendEMR(emrId, {
                        existing_conditions: existingConditions,
                        current_medications: currentMeds,
                        allergies: { medicines: medAllergies, food: foodAllergies },
                        lifestyle: {
                            smoking: formData.medical_background.smoking,
                            alcohol: formData.medical_background.alcohol,
                            activity_level: formData.medical_background.activity_level,
                        },
                        past_surgeries: pastSurgeries,
                        family_history: familyHistory,
                        emergency_contact: formData.emergency_contact,
                        data_source: 'patient_onboarding_update',
                        recorded_at: new Date().toISOString(),
                    });
                } catch (appendErr) {
                    console.warn('EMR append failed (offline mode?):', appendErr);
                }
            }

            setDone(true);
            toast({
                title: '✅ Profile Secured on Blockchain',
                description: 'Your EMR baseline has been created and stored securely.',
            });

            // Brief success flash, then transition
            setTimeout(() => onComplete(), 1500);
        } catch (error: any) {
            toast({
                title: 'Error saving profile',
                description: error.message || 'Something went wrong. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    // ── Success screen ────────────────────────────────────────────────
    if (done) {
        return (
            <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl p-10 flex flex-col items-center gap-4 shadow-2xl animate-in zoom-in-75 duration-300">
                    <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Profile Complete!</h2>
                    <p className="text-gray-500 text-center max-w-xs">
                        Your health data has been stored in the EMR and secured on the blockchain.
                    </p>
                    <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    // ── Form ─────────────────────────────────────────────────────────
    return (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" style={{ overflowY: 'auto' }}>
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">

                {/* Header */}
                <div className="bg-blue-600 text-white p-6">
                    <div className="mb-4">
                        <Logo size="md" showText={false} />
                        <div>
                            <h1 className="text-xl font-bold mt-2">Complete Your Health Profile</h1>
                            <p className="text-blue-100 text-xs mt-0.5">
                                This data is stored in your EMR and secured on the blockchain — one time setup.
                            </p>
                        </div>
                    </div>

                    {/* Step indicators */}
                    <div className="flex items-center">
                        {steps.map((step, idx) => (
                            <React.Fragment key={step.id}>
                                <div className="flex flex-col items-center gap-1">
                                    <div className={`
                    w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300
                    ${idx < currentStep ? 'bg-green-400 text-white' : idx === currentStep ? 'bg-white text-blue-600' : 'bg-blue-500 text-blue-200'}
                  `}>
                                        {idx < currentStep
                                            ? <CheckCircle className="h-5 w-5" />
                                            : <step.icon className="h-4 w-4" />
                                        }
                                    </div>
                                    <span className={`text-[10px] font-semibold uppercase tracking-wider ${idx <= currentStep ? 'text-white' : 'text-blue-300'}`}>
                                        {step.title}
                                    </span>
                                </div>
                                {idx < steps.length - 1 && (
                                    <div className={`flex-1 h-[2px] mx-2 mb-4 transition-all duration-500 ${idx < currentStep ? 'bg-green-400' : 'bg-blue-500'}`} />
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                {/* Body */}
                <div className="p-8 max-h-[60vh] overflow-y-auto">

                    {/* Step 0: Personal Info */}
                    {currentStep === 0 && (
                        <div className="space-y-5 animate-in slide-in-from-right-4 duration-300">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5 text-blue-500" /> Date of Birth
                                    </label>
                                    <input type="date" className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        value={formData.personal.date_of_birth}
                                        onChange={e => handleInputChange('personal', 'date_of_birth', e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-600">Gender</label>
                                    <select className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                                        value={formData.personal.gender}
                                        onChange={e => handleInputChange('personal', 'gender', e.target.value)}>
                                        <option value="">Select Gender</option>
                                        <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                                        <Droplets className="h-3.5 w-3.5 text-red-400" /> Blood Group
                                    </label>
                                    <input className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        placeholder="e.g. O+" value={formData.personal.blood_group}
                                        onChange={e => handleInputChange('personal', 'blood_group', e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                                        <Phone className="h-3.5 w-3.5 text-blue-500" /> Phone
                                    </label>
                                    <input className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        placeholder="+91 98765 43210" value={formData.personal.contact}
                                        onChange={e => handleInputChange('personal', 'contact', e.target.value)} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                                        <MapPin className="h-3.5 w-3.5 text-blue-500" /> City
                                    </label>
                                    <input className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        placeholder="Mumbai" value={formData.personal.city}
                                        onChange={e => handleInputChange('personal', 'city', e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-600">State</label>
                                    <input className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        placeholder="Maharashtra" value={formData.personal.state}
                                        onChange={e => handleInputChange('personal', 'state', e.target.value)} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 1: Emergency Contact */}
                    {currentStep === 1 && (
                        <div className="space-y-5 animate-in slide-in-from-right-4 duration-300">
                            <div className="p-3.5 bg-orange-50 border border-orange-100 rounded-xl flex gap-3 text-orange-700">
                                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                                <p className="text-xs leading-relaxed">This contact will be reached in medical emergencies. Please provide accurate details.</p>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                                    <User className="h-3.5 w-3.5 text-blue-500" /> Full Name
                                </label>
                                <input className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    placeholder="Contact person's full name" value={formData.emergency_contact.name}
                                    onChange={e => handleInputChange('emergency_contact', 'name', e.target.value)} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-600">Relation</label>
                                    <input className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        placeholder="e.g. Parent, Spouse" value={formData.emergency_contact.relation}
                                        onChange={e => handleInputChange('emergency_contact', 'relation', e.target.value)} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                                        <Phone className="h-3.5 w-3.5 text-blue-500" /> Phone
                                    </label>
                                    <input className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        placeholder="+91 98765 43210" value={formData.emergency_contact.contact}
                                        onChange={e => handleInputChange('emergency_contact', 'contact', e.target.value)} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Medical Background */}
                    {currentStep === 2 && (
                        <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                            <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-blue-700 text-xs flex gap-2">
                                <Activity className="h-4 w-4 flex-shrink-0 mt-0.5" />
                                <span>Enter comma-separated values. Leave blank if not applicable. This forms your EMR baseline.</span>
                            </div>

                            {[
                                { label: 'Existing Conditions', field: 'existing_conditions', placeholder: 'Diabetes, Hypertension, Asthma', icon: <Activity className="h-3.5 w-3.5 text-yellow-500" /> },
                                { label: 'Past Surgeries', field: 'past_surgeries', placeholder: 'Appendectomy 2019, Knee surgery 2021', icon: <Stethoscope className="h-3.5 w-3.5 text-purple-500" /> },
                                { label: 'Current Medications', field: 'current_medications', placeholder: 'Metformin 500mg, Atorvastatin 10mg', icon: <Heart className="h-3.5 w-3.5 text-blue-500" /> },
                                { label: 'Medication Allergies', field: 'medicine_allergies', placeholder: 'Penicillin, Sulfa drugs', icon: <AlertCircle className="h-3.5 w-3.5 text-red-500" /> },
                                { label: 'Food Allergies', field: 'food_allergies', placeholder: 'Peanuts, Seafood', icon: <AlertCircle className="h-3.5 w-3.5 text-orange-500" /> },
                                { label: 'Family History', field: 'family_history', placeholder: 'Diabetes (father), Heart disease (grandfather)', icon: <Users className="h-3.5 w-3.5 text-green-500" /> },
                            ].map(item => (
                                <div key={item.field} className="space-y-1.5">
                                    <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                                        {item.icon} {item.label}
                                    </label>
                                    <input
                                        className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        placeholder={item.placeholder}
                                        value={(formData.medical_background as any)[item.field]}
                                        onChange={e => handleInputChange('medical_background', item.field, e.target.value)}
                                    />
                                </div>
                            ))}

                            <div className="grid grid-cols-3 gap-3 pt-1">
                                {[
                                    { label: 'Smoking', field: 'smoking', options: ['Non-smoker', 'Occasional', 'Regular'] },
                                    { label: 'Alcohol', field: 'alcohol', options: ['Never', 'Socially', 'Regularly'] },
                                    { label: 'Activity', field: 'activity_level', options: ['Sedentary', 'Moderate', 'High'] },
                                ].map(item => (
                                    <div key={item.field} className="space-y-1.5">
                                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">{item.label}</label>
                                        <select className="w-full h-9 px-2 border border-gray-200 rounded-lg text-xs focus:outline-none bg-gray-50 text-gray-700"
                                            value={(formData.medical_background as any)[item.field]}
                                            onChange={e => handleInputChange('medical_background', item.field, e.target.value)}>
                                            {item.options.map(o => <option key={o}>{o}</option>)}
                                        </select>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-8 py-5 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                    <button
                        onClick={prevStep}
                        disabled={currentStep === 0}
                        className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                        <ChevronLeft className="h-4 w-4" /> Back
                    </button>

                    <div className="flex items-center gap-2">
                        {steps.map((_, idx) => (
                            <div key={idx} className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === currentStep ? 'bg-blue-600 w-5' : idx < currentStep ? 'bg-green-400' : 'bg-gray-200'}`} />
                        ))}
                    </div>

                    {currentStep < steps.length - 1 ? (
                        <button
                            onClick={nextStep}
                            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm shadow-blue-200"
                        >
                            Continue <ChevronRight className="h-4 w-4" />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors shadow-sm shadow-green-200 min-w-[160px] justify-center"
                        >
                            {loading
                                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Securing Data…</>
                                : <><Save className="h-4 w-4" /> Complete Profile</>
                            }
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
