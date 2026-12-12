
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';

import {
  FilePlus2,
  MapPin,
  ImagePlus,
  FileText,
  Building2,
  Tag,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  Upload,
  X,
  Mic,
  MicOff,
  LoaderCircle,
  AlertCircle,
  Sparkles,
  AlertTriangle,
  EyeOff,
  LocateFixed,
  ExternalLink,
  CopyCheck,
  Bot,
  Wand2
} from 'lucide-react';
import {
  suggestCategory,
  detectPriorityLevel,
  getPriorityBadgeStyle
} from '../utils/complaintHelpers';

const API_URL = 'http://localhost:5000/api';

function SubmitComplaint() {
  const { i18n } = useTranslation();
  const isHindi = i18n.language.startsWith('hi');

  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    department: '',
    description: '',
    location: ''
  });

  const [categoryManuallySelected, setCategoryManuallySelected] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [coordinates, setCoordinates] = useState({ lat: null, lng: null });
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const [duplicates, setDuplicates] = useState([]);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);
  const [confirmSeparateIssue, setConfirmSeparateIssue] = useState(false);

  // AI Complaint Assistant State
  const [assistantPrompt, setAssistantPrompt] = useState('');
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantResponse, setAssistantResponse] = useState(null);
  const [assistantError, setAssistantError] = useState('');

  const [departments, setDepartments] = useState([]);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');

  const [loading, setLoading] = useState(false);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [isListening, setIsListening] = useState(false);

  const [voiceLanguage, setVoiceLanguage] = useState('hi-IN');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [complaintId, setComplaintId] = useState('');

  const text = {
    title: isHindi ? 'शिकायत दर्ज करें' : 'Submit a Complaint',
    subtitle: isHindi
      ? 'अपनी समस्या बताएं और अपने समुदाय को बेहतर बनाने में मदद करें।'
      : 'Report your civic issue and help make your community better.',

    complaintTitle: isHindi ? 'शिकायत का शीर्षक' : 'Complaint Title',
    category: isHindi ? 'शिकायत की श्रेणी' : 'Complaint Category',
    department: isHindi ? 'विभाग चुनें' : 'Select Department',
    description: isHindi ? 'शिकायत का विवरण' : 'Complaint Description',
    location: isHindi ? 'शिकायत का स्थान' : 'Complaint Location',

    titlePlaceholder: isHindi
      ? 'अपनी शिकायत का शीर्षक लिखें'
      : 'Enter complaint title',

    descriptionPlaceholder: isHindi
      ? 'अपनी समस्या विस्तार से बताएं...'
      : 'Explain your problem in detail...',

    locationPlaceholder: isHindi
      ? 'क्षेत्र, सड़क या कॉलोनी का नाम लिखें'
      : 'Enter area, street or locality',

    selectCategory: isHindi ? 'श्रेणी चुनें' : 'Select Category',
    selectDepartment: isHindi ? 'विभाग चुनें' : 'Select Department',

    water: isHindi ? 'पानी की समस्या' : 'Water Supply',
    road: isHindi ? 'सड़क की समस्या' : 'Road Damage',
    electricity: isHindi ? 'बिजली की समस्या' : 'Electricity',
    garbage: isHindi ? 'कचरा प्रबंधन' : 'Garbage Collection',
    drainage: isHindi ? 'नाली और जल निकासी' : 'Drainage',
    streetLight: isHindi ? 'स्ट्रीट लाइट' : 'Street Light',
    sanitation: isHindi ? 'स्वच्छता' : 'Sanitation',
    other: isHindi ? 'अन्य' : 'Other',

    voiceTitle: isHindi ? 'आवाज से शिकायत लिखें' : 'Voice Complaint',
    voiceDescription: isHindi
      ? 'माइक पर क्लिक करके अपनी शिकायत बोलें।'
      : 'Click the microphone and speak your complaint.',

    startRecording: isHindi ? 'बोलना शुरू करें' : 'Start Speaking',
    stopRecording: isHindi ? 'रिकॉर्डिंग रोकें' : 'Stop Recording',
    listening: isHindi ? 'आपकी आवाज़ सुनी जा रही है...' : 'Listening to your voice...',

    voiceHindi: 'हिंदी',
    voiceEnglish: 'English',

    voiceNotSupported: isHindi
      ? 'आपका ब्राउज़र Voice Recognition को सपोर्ट नहीं करता। Chrome का उपयोग करें।'
      : 'Your browser does not support Voice Recognition. Please use Chrome.',

    microphoneError: isHindi
      ? 'माइक्रोफोन शुरू नहीं हो सका। कृपया माइक्रोफोन की अनुमति दें।'
      : 'Microphone could not start. Please allow microphone access.',

    imageTitle: isHindi ? 'फोटो अपलोड करें' : 'Upload Supporting Image',
    imageDescription: isHindi
      ? 'PNG, JPG या WEBP (अधिकतम 5 MB)'
      : 'PNG, JPG or WEBP (Maximum 5 MB)',

    uploadText: isHindi ? 'फोटो अपलोड करने के लिए क्लिक करें' : 'Click to upload an image',
    imagePreview: isHindi ? 'फोटो का प्रीव्यू' : 'Image Preview',
    removeImage: isHindi ? 'फोटो हटाएं' : 'Remove Image',

    submit: isHindi ? 'शिकायत जमा करें' : 'Submit Complaint',
    submitting: isHindi ? 'शिकायत जमा हो रही है...' : 'Submitting Complaint...',

    back: isHindi ? 'वापस जाएं' : 'Go Back',

    successTitle: isHindi
      ? 'शिकायत सफलतापूर्वक दर्ज हो गई!'
      : 'Complaint Submitted Successfully!',

    successDescription: isHindi
      ? 'आपकी शिकायत दर्ज कर ली गई है। आप अपनी ट्रैकिंग आईडी से इसकी स्थिति देख सकते हैं।'
      : 'Your complaint has been registered. You can track its status using your tracking ID.',

    trackingId: isHindi ? 'ट्रैकिंग आईडी' : 'Tracking ID',
    viewComplaints: isHindi ? 'मेरी शिकायतें देखें' : 'View My Complaints',
    newComplaint: isHindi ? 'नई शिकायत दर्ज करें' : 'Submit Another Complaint',

    departmentsError: isHindi
      ? 'विभागों की जानकारी प्राप्त नहीं हो सकी।'
      : 'Unable to fetch departments.',

    loginError: isHindi
      ? 'कृपया दोबारा लॉगिन करें।'
      : 'Please login again.',

    requiredError: isHindi
      ? 'कृपया सभी आवश्यक जानकारी भरें।'
      : 'Please fill all required fields.',

    titleError: isHindi
      ? 'शीर्षक कम से कम 5 अक्षरों का होना चाहिए।'
      : 'Complaint title must contain at least 5 characters.',

    descriptionError: isHindi
      ? 'कृपया शिकायत का थोड़ा और विवरण दें।'
      : 'Please provide a more detailed description.',

    imageError: isHindi
      ? 'कृपया PNG, JPG या WEBP फोटो चुनें।'
      : 'Please select a PNG, JPG or WEBP image.',

    imageSizeError: isHindi
      ? 'फोटो का आकार 5 MB से कम होना चाहिए।'
      : 'Image size must be less than 5 MB.',

    submissionError: isHindi
      ? 'शिकायत जमा नहीं हो सकी। कृपया दोबारा कोशिश करें।'
      : 'Complaint submission failed. Please try again.'
  };

  const categories = [
    { value: 'Water Supply', label: text.water },
    { value: 'Road Damage', label: text.road },
    { value: 'Electricity', label: text.electricity },
    { value: 'Garbage Collection', label: text.garbage },
    { value: 'Drainage', label: text.drainage },
    { value: 'Street Light', label: text.streetLight },
    { value: 'Sanitation', label: text.sanitation },
    { value: 'Other', label: text.other }
  ];

  const inputStyle =
    'w-full bg-[#FFFDF9] border border-[#E8DCC8] rounded-xl px-4 py-3.5 text-[#513B32] outline-none focus:ring-2 focus:ring-[#C8D9D0] focus:border-[#8DAF9C] transition placeholder:text-[#B5A59A]';

  const labelStyle =
    'block text-sm font-semibold text-[#513B32] mb-2';

  // Fetch departments
  useEffect(() => {
    let active = true;

    const fetchDepartments = async () => {
      try {
        const token = localStorage.getItem('civiccare_token');

        if (!token) {
          throw new Error(text.loginError);
        }

        const response = await fetch(`${API_URL}/departments`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || text.departmentsError);
        }

        const departmentList =
          result.departments ||
          result.data?.departments ||
          result.data ||
          [];

        if (active) {
          setDepartments(
            Array.isArray(departmentList) ? departmentList : []
          );
        }

      } catch (err) {
        if (active) {
          setError(err.message || text.departmentsError);
        }
      } finally {
        if (active) {
          setDepartmentsLoading(false);
        }
      }
    };

    fetchDepartments();

    return () => {
      active = false;
    };
  }, []);

  // Smart Categorization & Automatic Priority Detection
  const smartCategory = suggestCategory(formData.title, formData.description);
  const detectedPriority = detectPriorityLevel(formData.title, formData.description);

  const hasEnoughInputForDuplicateCheck =
    formData.title.trim().length >= 5 &&
    (formData.location.trim().length >= 3 ||
      (coordinates.lat !== null && coordinates.lng !== null));

  const visibleDuplicates = hasEnoughInputForDuplicateCheck ? duplicates : [];

  // Debounced Duplicate Complaint Detection
  useEffect(() => {
    const token = localStorage.getItem('civiccare_token');
    if (!token || !hasEnoughInputForDuplicateCheck) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setCheckingDuplicates(true);
        const response = await fetch(`${API_URL}/complaints/check-duplicate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          signal: controller.signal,
          body: JSON.stringify({
            title: formData.title.trim(),
            category: formData.category,
            description: formData.description.trim(),
            location: formData.location.trim(),
            lat: coordinates.lat,
            lng: coordinates.lng
          })
        });

        const result = await response.json();

        if (response.ok && Array.isArray(result.duplicates)) {
          setDuplicates(result.duplicates);
          if (result.duplicates.length === 0) {
            setConfirmSeparateIssue(false);
          }
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setDuplicates([]);
        }
      } finally {
        setCheckingDuplicates(false);
      }
    }, 600);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    hasEnoughInputForDuplicateCheck,
    formData.title,
    formData.category,
    formData.description,
    formData.location,
    coordinates.lat,
    coordinates.lng
  ]);

  // Input handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'category') {
      setCategoryManuallySelected(Boolean(value));
    }

    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (!categoryManuallySelected && (name === 'title' || name === 'description')) {
        const autoCat = suggestCategory(next.title, next.description);
        if (autoCat) {
          next.category = autoCat;
        }
      }
      return next;
    });

    setError('');
  };

  // Live GPS Location
  const handleLiveGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsError(
        isHindi
          ? 'आपका ब्राउज़र GPS लोकेशन सपोर्ट नहीं करता।'
          : 'Your browser does not support GPS geolocation.'
      );
      return;
    }

    setGpsLoading(true);
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));

        setCoordinates({ lat, lng });

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          const geo = await res.json();
          const address =
            geo?.display_name || `Lat: ${lat}, Lng: ${lng}`;

          setFormData((prev) => ({
            ...prev,
            location: address.slice(0, 200)
          }));
        } catch {
          setFormData((prev) => ({
            ...prev,
            location: `Lat: ${lat}, Lng: ${lng}`
          }));
        } finally {
          setGpsLoading(false);
        }
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === 1) {
          setGpsError(
            isHindi
              ? 'लोकेशन अनुमति अस्वीकार की गई। कृपया ब्राउज़र सेटिंग से अनुमति दें।'
              : 'Location permission denied. Please allow location access in your browser.'
          );
        } else {
          setGpsError(
            isHindi
              ? 'लाइव GPS लोकेशन प्राप्त नहीं हो सकी।'
              : 'Unable to fetch live GPS location. Please enter it manually.'
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const clearGpsCoordinates = () => {
    setCoordinates({ lat: null, lng: null });
    setGpsError('');
  };

  // AI Complaint Assistant Handler
  const handleAskAssistant = async () => {
    const query = assistantPrompt.trim() || formData.description.trim() || formData.title.trim();
    if (!query) {
      setAssistantError(
        isHindi
          ? 'कृपया समस्या का थोड़ा विवरण या सवाल लिखें।'
          : 'Please describe your issue or ask a question first.'
      );
      return;
    }

    const token = localStorage.getItem('civiccare_token');
    if (!token) {
      setAssistantError(text.loginError);
      return;
    }

    try {
      setAssistantLoading(true);
      setAssistantError('');

      const response = await fetch(`${API_URL}/ai/assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          prompt: query,
          title: formData.title,
          description: formData.description,
          location: formData.location,
          language: isHindi ? 'hi' : 'en'
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'AI Assistant failed');
      }

      setAssistantResponse(data);
    } catch (err) {
      setAssistantError(err.message || 'Unable to reach AI Assistant');
    } finally {
      setAssistantLoading(false);
    }
  };

  const applyAssistantDraft = () => {
    const draft = assistantResponse?.draft;
    if (!draft) return;

    setCategoryManuallySelected(true);
    setFormData((prev) => ({
      ...prev,
      title: draft.title || prev.title,
      description: draft.description || prev.description,
      category: draft.category || prev.category,
      department: draft.department || prev.department
    }));
    setError('');
  };

  // Image upload
  const handleImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(text.imageError);
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(text.imageSizeError);
      e.target.value = '';
      return;
    }

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setError('');
  };

  // Remove image
  const removeImage = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(null);
    setPreview('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Voice recognition
  const startVoiceRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(text.voiceNotSupported);
      return;
    }

    try {
      const recognition = new SpeechRecognition();

      recognition.lang = voiceLanguage;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        setError('');
      };

      recognition.onresult = (event) => {
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }

        if (finalTranscript.trim()) {
          setFormData((prev) => ({
            ...prev,
            description: `${prev.description} ${finalTranscript}`.trim()
          }));
        }
      };

      recognition.onerror = (event) => {
        console.error('Voice Recognition Error:', event.error);

        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setError(text.microphoneError);
        }

        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);

        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
        }
      };

      recognitionRef.current = recognition;
      recognition.start();

    } catch (err) {
      console.error(err);
      setError(text.microphoneError);
      setIsListening(false);
    }
  };

  // Stop voice recognition
  const stopVoiceRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    setIsListening(false);
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Reset form
  const resetForm = () => {
    stopVoiceRecognition();

    setFormData({
      title: '',
      category: '',
      department: '',
      description: '',
      location: ''
    });

    setCategoryManuallySelected(false);
    setIsAnonymous(false);
    setCoordinates({ lat: null, lng: null });
    setGpsError('');
    setDuplicates([]);
    setConfirmSeparateIssue(false);
    removeImage();
    setError('');
    setSuccess(false);
    setComplaintId('');
  };

  // Submit complaint
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !formData.title.trim() ||
      !formData.category ||
      !formData.description.trim() ||
      !formData.location.trim()
    ) {
      setError(text.requiredError);
      return;
    }

    if (formData.title.trim().length < 5) {
      setError(text.titleError);
      return;
    }

    if (formData.description.trim().length < 15) {
      setError(text.descriptionError);
      return;
    }

    const token = localStorage.getItem('civiccare_token');

    if (!token) {
      setError(text.loginError);
      return;
    }

    if (visibleDuplicates.length > 0 && !confirmSeparateIssue) {
      setError(
        isHindi
          ? 'समान शिकायत पहले से मौजूद है। कृपया ऊपर दिए गए चेकबॉक्स को चिह्नित करें यदि यह एक अलग समस्या है।'
          : 'Similar active complaint(s) were detected. Please check the confirmation box above if this is a separate issue.'
      );
      return;
    }

    stopVoiceRecognition();
    setLoading(true);

    try {
      const data = new FormData();

      data.append('title', formData.title.trim());
      data.append('category', formData.category);
      data.append('department', formData.department);
      data.append('description', formData.description.trim());
      data.append('location', formData.location.trim());
      data.append('priority', detectedPriority);
      data.append('isAnonymous', String(isAnonymous));

      if (coordinates.lat !== null && coordinates.lng !== null) {
        data.append('lat', String(coordinates.lat));
        data.append('lng', String(coordinates.lng));
      }

      if (image) {
        data.append('image', image);
      }

      // Correct backend endpoint
      const response = await fetch(`${API_URL}/complaints/submit`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: data
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || text.submissionError);
      }

      const savedComplaint =
        result.complaint ||
        result.data?.complaint ||
        result.data ||
        {};

      setComplaintId(
        savedComplaint.trackingId ||
        savedComplaint._id ||
        ''
      );

      setSuccess(true);

      setFormData({
        title: '',
        category: '',
        department: '',
        description: '',
        location: ''
      });

      setCategoryManuallySelected(false);
      setIsAnonymous(false);
      setCoordinates({ lat: null, lng: null });
      setDuplicates([]);
      setConfirmSeparateIssue(false);
      removeImage();

    } catch (err) {
      console.error('Complaint Submission Error:', err);
      setError(err.message || text.submissionError);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF3E6] py-10 px-4 sm:px-6">

      <div className="max-w-4xl mx-auto">

        <Link
          to="/user-dashboard"
          className="inline-flex items-center gap-2 text-[#355E4B] font-semibold mb-6 hover:gap-3 transition-all"
        >
          <ArrowLeft size={19} />
          {text.back}
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center bg-[#DCE8DF] p-4 rounded-2xl mb-4">
            <FilePlus2 size={32} className="text-[#355E4B]" />
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-[#513B32]">
            {text.title}
          </h1>

          <p className="text-[#8B776C] mt-3 max-w-xl mx-auto">
            {text.subtitle}
          </p>
        </motion.div>

        {success ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#FFFDF9] rounded-3xl shadow-xl p-8 text-center border border-[#DCE8DF]"
          >
            <div className="bg-[#DCE8DF] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={42} className="text-[#355E4B]" />
            </div>

            <h2 className="text-2xl font-bold text-[#355E4B]">
              {text.successTitle}
            </h2>

            <p className="text-[#8B776C] mt-3">
              {text.successDescription}
            </p>

            {complaintId && (
              <div className="bg-[#FFF3E6] rounded-2xl p-5 mt-6">
                <p className="text-sm text-[#8B776C]">
                  {text.trackingId}
                </p>

                <p className="text-xl font-bold text-[#355E4B] mt-2 break-all">
                  {complaintId}
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-7">

              <Link
                to="/my-complaints"
                className="bg-[#355E4B] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#294B3B] transition"
              >
                {text.viewComplaints}
              </Link>

              <button
                onClick={resetForm}
                className="bg-[#DCE8DF] text-[#355E4B] px-6 py-3 rounded-xl font-semibold hover:bg-[#C8D9CD] transition"
              >
                {text.newComplaint}
              </button>

            </div>
          </motion.div>
        ) : (

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#FFFDF9] rounded-3xl shadow-xl p-5 sm:p-8 border border-[#E8DCC8]"
          >

            <div className="flex items-center gap-3 border-b border-[#E8DCC8] pb-5 mb-7">

              <div className="bg-[#DCE8DF] p-3 rounded-xl">
                <ShieldCheck size={25} className="text-[#355E4B]" />
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#513B32]">
                  {isHindi ? 'शिकायत की जानकारी' : 'Complaint Information'}
                </h2>

                <p className="text-sm text-[#8B776C]">
                  {isHindi
                    ? 'सभी आवश्यक जानकारी भरें।'
                    : 'Please fill in all required information.'}
                </p>
              </div>

            </div>

            {error && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
                <AlertCircle size={20} className="shrink-0 mt-0.5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            <div className="space-y-6">

              {/* AI Complaint Assistant */}
              <div className="rounded-2xl border border-[#C8D9D0] bg-[#EAF2ED]/70 p-4 sm:p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="rounded-xl bg-[#355E4B] p-2.5 text-white">
                    <Bot size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#355E4B]">
                      {isHindi ? 'AI शिकायत सहायक' : 'AI Complaint Assistant'}
                    </h3>
                    <p className="text-xs text-[#456858]">
                      {isHindi
                        ? 'अपनी समस्या संक्षेप में लिखें — AI बेहतर शीर्षक, विवरण और विभाग सुझाएगा।'
                        : 'Describe your issue briefly or ask a question — AI will draft a structured complaint.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={assistantPrompt}
                    onChange={(e) => {
                      setAssistantPrompt(e.target.value);
                      setAssistantError('');
                    }}
                    placeholder={
                      isHindi
                        ? 'जैसे: सेक्टर 4 में 3 दिन से पानी नहीं आ रहा है...'
                        : 'e.g., Broken water pipe leaking near Sector 4 market for 3 days...'
                    }
                    className="flex-1 rounded-xl border border-[#C8D9D0] bg-white px-3.5 py-2.5 text-sm text-[#513B32] outline-none focus:border-[#355E4B]"
                  />

                  <button
                    type="button"
                    onClick={handleAskAssistant}
                    disabled={assistantLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#355E4B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#294B3B] disabled:opacity-60"
                  >
                    {assistantLoading ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Wand2 size={16} />
                    )}
                    {assistantLoading
                      ? (isHindi ? 'विश्लेषण...' : 'Thinking...')
                      : (isHindi ? 'AI से मदद लें' : 'Ask AI')}
                  </button>
                </div>

                {assistantError && (
                  <p className="mt-2 text-xs font-medium text-red-600">{assistantError}</p>
                )}

                {assistantResponse && (
                  <div className="mt-3 rounded-xl border border-[#C8D9D0] bg-white p-3.5 text-xs space-y-2.5">
                    <p className="font-medium text-[#513B32]">{assistantResponse.reply}</p>

                    {assistantResponse.missingTips?.length > 0 && (
                      <ul className="list-disc pl-4 space-y-1 text-[#806D62]">
                        {assistantResponse.missingTips.map((tip) => (
                          <li key={tip}>{tip}</li>
                        ))}
                      </ul>
                    )}

                    {assistantResponse.draft && (
                      <div className="pt-2 border-t border-[#EEE3D8] flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#355E4B]">
                          {assistantResponse.draft.category} • {assistantResponse.draft.priority} Priority
                        </span>
                        <button
                          type="button"
                          onClick={applyAssistantDraft}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#355E4B] px-3 py-1.5 font-semibold text-white hover:bg-[#294B3B]"
                        >
                          <Sparkles size={13} />
                          {isHindi ? 'फ़ॉर्म में लागू करें' : 'Apply Draft to Form'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Complaint Title */}
              <div>
                <label className={labelStyle}>
                  <span className="inline-flex items-center gap-2">
                    <FileText size={17} />
                    {text.complaintTitle} *
                  </span>
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder={text.titlePlaceholder}
                  minLength={5}
                  maxLength={100}
                  required
                  className={inputStyle}
                />
              </div>

              {/* Category and Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <label className={labelStyle}>
                    <span className="inline-flex items-center gap-2">
                      <Tag size={17} />
                      {text.category} *
                    </span>
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className={inputStyle}
                  >
                    <option value="">
                      {text.selectCategory}
                    </option>

                    {categories.map((category) => (
                      <option
                        key={category.value}
                        value={category.value}
                      >
                        {category.label}
                      </option>
                    ))}
                  </select>

                  {smartCategory && (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#EAF2ED] px-3 py-1.5 text-xs text-[#355E4B]">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Sparkles size={14} />
                        {isHindi ? 'स्मार्ट सुझाव:' : 'Smart Suggestion:'}{' '}
                        <strong>{smartCategory}</strong>
                      </span>

                      {formData.category !== smartCategory && (
                        <button
                          type="button"
                          onClick={() => {
                            setCategoryManuallySelected(false);
                            setFormData((prev) => ({
                              ...prev,
                              category: smartCategory
                            }));
                          }}
                          className="font-bold underline hover:text-[#234133]"
                        >
                          {isHindi ? 'लागू करें' : 'Apply'}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className={labelStyle}>
                    <span className="inline-flex items-center gap-2">
                      <Building2 size={17} />
                      {text.department}
                    </span>
                  </label>

                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className={inputStyle}
                  >
                    <option value="">
                      {departmentsLoading
                        ? (isHindi ? 'लोड हो रहा है...' : 'Loading...')
                        : text.selectDepartment}
                    </option>

                    {departments.map((department) => (
                      <option
                        key={department._id}
                        value={department.name}
                      >
                        {department.name}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              {/* Voice Complaint */}
              <div className="bg-[#F0F5F0] border border-[#C8D9CD] rounded-2xl p-5">

                <div className="flex items-center gap-3 mb-3">

                  <div className="bg-[#DCE8DF] p-3 rounded-xl">
                    <Mic size={23} className="text-[#355E4B]" />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#355E4B]">
                      {text.voiceTitle}
                    </h3>

                    <p className="text-sm text-[#8B776C]">
                      {text.voiceDescription}
                    </p>
                  </div>

                </div>

                <div className="flex gap-2 mb-4">

                  <button
                    type="button"
                    onClick={() => setVoiceLanguage('hi-IN')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                      voiceLanguage === 'hi-IN'
                        ? 'bg-[#355E4B] text-white'
                        : 'bg-white text-[#355E4B] border border-[#C8D9CD]'
                    }`}
                  >
                    🇮🇳 {text.voiceHindi}
                  </button>

                  <button
                    type="button"
                    onClick={() => setVoiceLanguage('en-IN')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                      voiceLanguage === 'en-IN'
                        ? 'bg-[#355E4B] text-white'
                        : 'bg-white text-[#355E4B] border border-[#C8D9CD]'
                    }`}
                  >
                    🇬🇧 {text.voiceEnglish}
                  </button>

                </div>

                <button
                  type="button"
                  onClick={
                    isListening
                      ? stopVoiceRecognition
                      : startVoiceRecognition
                  }
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold transition ${
                    isListening
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : 'bg-[#355E4B] text-white hover:bg-[#294B3B]'
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff size={19} />
                      {text.stopRecording}
                    </>
                  ) : (
                    <>
                      <Mic size={19} />
                      {text.startRecording}
                    </>
                  )}
                </button>

                {isListening && (
                  <p className="text-sm text-[#355E4B] font-medium mt-3 animate-pulse">
                    ● {text.listening}
                  </p>
                )}

              </div>

              {/* Description */}
              <div>
                <label className={labelStyle}>
                  <span className="inline-flex items-center gap-2">
                    <FileText size={17} />
                    {text.description} *
                  </span>
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  minLength={15}
                  maxLength={1000}
                  placeholder={text.descriptionPlaceholder}
                  required
                  className={`${inputStyle} resize-y`}
                />

                <p className="text-xs text-[#A18D80] text-right mt-2">
                  {formData.description.length}/1000
                </p>
              </div>

              {/* Automatic Priority Detection Banner */}
              {(formData.title.trim() || formData.description.trim()) && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8DCC8] bg-[#FFF8EE] px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Sparkles size={18} className="text-[#355E4B]" />
                    <div>
                      <p className="text-sm font-semibold text-[#513B32]">
                        {isHindi ? 'स्वचालित प्राथमिकता पहचान' : 'Automatic Priority Detection'}
                      </p>
                      <p className="text-xs text-[#8B776C]">
                        {isHindi
                          ? 'आपकी शिकायत के विवरण के आधार पर प्राथमिकता अपने-आप तय की गई है।'
                          : 'Priority is automatically assessed from your complaint urgency keywords.'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3.5 py-1 text-xs font-bold ${getPriorityBadgeStyle(detectedPriority)}`}
                  >
                    {detectedPriority} {isHindi ? 'प्राथमिकता' : 'Priority'}
                  </span>
                </div>
              )}

              {/* Location + Live GPS */}
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-sm font-semibold text-[#513B32]">
                    <span className="inline-flex items-center gap-2">
                      <MapPin size={17} />
                      {text.location} *
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={handleLiveGpsLocation}
                    disabled={gpsLoading}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#DCE8DF] px-3 py-1.5 text-xs font-semibold text-[#355E4B] transition hover:bg-[#C8D9CD] disabled:opacity-60"
                  >
                    {gpsLoading ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : (
                      <LocateFixed size={14} />
                    )}
                    {gpsLoading
                      ? (isHindi ? 'लोकेशन मिल रही है...' : 'Detecting GPS...')
                      : (isHindi ? 'लाइव GPS लोकेशन उपयोग करें' : 'Use Live GPS Location')}
                  </button>
                </div>

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder={text.locationPlaceholder}
                  maxLength={200}
                  required
                  className={inputStyle}
                />

                {gpsError && (
                  <p className="mt-2 text-xs text-red-600">{gpsError}</p>
                )}

                {coordinates.lat !== null && coordinates.lng !== null && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#EAF2ED] px-3.5 py-2 text-xs text-[#355E4B]">
                    <span className="font-medium">
                      GPS: {coordinates.lat}, {coordinates.lng}
                    </span>

                    <div className="flex items-center gap-3">
                      <a
                        href={`https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold underline"
                      >
                        {isHindi ? 'मैप पर देखें' : 'View on Map'}
                        <ExternalLink size={12} />
                      </a>

                      <button
                        type="button"
                        onClick={clearGpsCoordinates}
                        className="font-semibold text-[#A34D3D] hover:underline"
                      >
                        {isHindi ? 'हटाएं' : 'Clear'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Duplicate Complaint Detection Alert */}
              {checkingDuplicates && (
                <div className="flex items-center gap-2 rounded-xl bg-[#FFF8EE] px-4 py-3 text-xs text-[#8B776C] border border-[#E8DCC8]">
                  <LoaderCircle size={15} className="animate-spin text-[#355E4B]" />
                  {isHindi
                    ? 'समान सक्रिय शिकायतों की जांच की जा रही है...'
                    : 'Checking for similar active complaints nearby...'}
                </div>
              )}

              {!checkingDuplicates && visibleDuplicates.length > 0 && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-700" />
                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-amber-900">
                        {isHindi
                          ? 'संभावित डुप्लिकेट शिकायतें मिलीं'
                          : 'Possible Duplicate Complaint(s) Detected'}
                      </h3>
                      <p className="mt-1 text-xs text-amber-800">
                        {isHindi
                          ? 'इसी तरह की सक्रिय शिकायतें पहले से दर्ज हैं। कृपया जांच लें:'
                          : 'Similar active complaints already exist in the system:'}
                      </p>

                      <div className="mt-3 space-y-2">
                        {visibleDuplicates.map((dup) => (
                          <div
                            key={dup._id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-[#513B32]">
                                {dup.title}{' '}
                                <span className="text-[#355E4B]">({dup.trackingId})</span>
                              </p>
                              <p className="text-[#8B776C]">
                                {dup.location} • {dup.status} • {dup.similarityScore}%{' '}
                                {isHindi ? 'समानता' : 'match'}
                              </p>
                            </div>

                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-800">
                              <CopyCheck size={12} />
                              {dup.category}
                            </span>
                          </div>
                        ))}
                      </div>

                      <label className="mt-3 flex items-center gap-2 text-xs font-semibold text-amber-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={confirmSeparateIssue}
                          onChange={(e) => {
                            setConfirmSeparateIssue(e.target.checked);
                            setError('');
                          }}
                          className="h-4 w-4 accent-[#355E4B]"
                        />
                        {isHindi
                          ? 'मैं पुष्टि करता/करती हूँ कि यह एक अलग समस्या है और फिर भी जमा करना चाहता/चाहती हूँ।'
                          : 'I confirm this is a separate issue — proceed with submission'}
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Anonymous Complaint Submission Toggle */}
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E8DCC8] bg-[#FFF8EE] p-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-[#DCE8DF] p-2.5 text-[#355E4B]">
                    <EyeOff size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#513B32]">
                      {isHindi ? 'गुमनाम रूप से शिकायत दर्ज करें' : 'Submit Anonymously'}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#8B776C]">
                      {isHindi
                        ? 'एडमिन को आपका नाम, ईमेल और फ़ोन नंबर नहीं दिखेगा, लेकिन आप अपनी शिकायत ट्रैक कर सकेंगे।'
                        : 'Your name, email, and phone will be hidden from administrators while you can still track status updates.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isAnonymous}
                  aria-label="Submit Anonymously"
                  onClick={() => setIsAnonymous((prev) => !prev)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    isAnonymous ? 'bg-[#355E4B]' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                      isAnonymous ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Image Upload */}
              <div>

                <label className={labelStyle}>
                  <span className="inline-flex items-center gap-2">
                    <ImagePlus size={17} />
                    {text.imageTitle}
                  </span>
                </label>

                <label
                  htmlFor="complaint-image"
                  className="flex flex-col items-center justify-center border-2 border-dashed border-[#C8D9D0] bg-[#C8D9D0]/20 rounded-2xl p-7 cursor-pointer hover:bg-[#C8D9D0]/40 transition"
                >

                  <div className="bg-[#C8D9D0] p-4 rounded-full mb-3">
                    <Upload size={25} className="text-[#355E4B]" />
                  </div>

                  <p className="font-semibold text-[#513B32] text-center">
                    {text.uploadText}
                  </p>

                  <p className="text-xs text-[#8B776C] mt-2">
                    {text.imageDescription}
                  </p>

                  <input
                    ref={fileInputRef}
                    id="complaint-image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImage}
                    className="hidden"
                  />

                </label>

                {preview && (
                  <div className="mt-5 bg-[#FFF3E6] p-4 rounded-2xl">

                    <div className="flex justify-between items-center mb-3">

                      <p className="text-sm font-semibold text-[#513B32]">
                        {text.imagePreview}
                      </p>

                      <button
                        type="button"
                        onClick={removeImage}
                        className="text-red-500 hover:text-red-700 flex items-center gap-1 text-sm font-semibold"
                      >
                        <X size={17} />
                        {text.removeImage}
                      </button>

                    </div>

                    <img
                      src={preview}
                      alt="Complaint Preview"
                      className="w-full max-h-64 object-contain rounded-xl bg-white"
                    />

                    <p className="text-xs text-[#8B776C] mt-2">
                      {image?.name}
                    </p>

                  </div>
                )}

              </div>

            </div>

            {/* Submit Button */}
            <div className="mt-9 pt-6 border-t border-[#E8DCC8]">

              <button
                type="submit"
                disabled={loading || departmentsLoading}
                className="w-full flex items-center justify-center gap-3 bg-[#355E4B] hover:bg-[#294B3B] disabled:opacity-60 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold text-lg shadow-lg transition"
              >

                {loading ? (
                  <>
                    <LoaderCircle size={21} className="animate-spin" />
                    {text.submitting}
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={21} />
                    {text.submit}
                  </>
                )}

              </button>

              <p className="text-center text-xs text-[#A18D80] mt-4">
                <ShieldCheck size={14} className="inline mr-1" />
                {isHindi
                  ? 'आपकी शिकायत सुरक्षित रूप से दर्ज की जाएगी।'
                  : 'Your complaint will be securely registered.'}
              </p>

            </div>

          </motion.form>

        )}

      </div>
    </div>
  );
}

export default SubmitComplaint;
