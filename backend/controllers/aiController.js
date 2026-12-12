const fs = require('fs');
const path = require('path');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const {
    categorizeComplaint,
    detectPriority,
    jaccardSimilarity,
    normalizeText
} = require('../utils/complaintIntelligence');
const { SLA_HOURS } = require('../utils/escalationService');

const CATEGORY_TO_DEPT_HINT = {
    'Water Supply': 'Water',
    'Road Damage': 'Public Works',
    Electricity: 'Electricity',
    'Garbage Collection': 'Sanitation',
    Drainage: 'Drainage',
    'Street Light': 'Electricity',
    Sanitation: 'Sanitation',
    Other: 'General'
};

// 1. AI Complaint Assistant
const complaintAssistant = async (req, res) => {
    try {
        const {
            prompt = '',
            title = '',
            description = '',
            location = '',
            language = 'en'
        } = req.body;

        const isHindi = String(language).startsWith('hi');
        const combinedInput = `${prompt} ${title} ${description}`.trim();

        if (!combinedInput) {
            return res.status(400).json({
                success: false,
                message: isHindi
                    ? 'कृपया अपनी समस्या का थोड़ा विवरण लिखें।'
                    : 'Please describe your issue or ask a question.'
            });
        }

        const lower = normalizeText(combinedInput);

        // Conversational Q&A shortcuts
        if (
            lower.includes('how long') ||
            lower.includes('sla') ||
            lower.includes('kitna time') ||
            lower.includes('kitne din')
        ) {
            return res.status(200).json({
                success: true,
                mode: 'qa',
                reply: isHindi
                    ? 'गंभीर (Critical) शिकायतों का SLA 12 घंटे, उच्च (High) का 24 घंटे, और सामान्य (Medium/Low) शिकायतों का 72 घंटे है। समय सीमा पार होने पर शिकायत अपने-आप एस्केलेट हो जाती है।'
                    : 'Resolution SLA is 12 hours for Critical issues, 24 hours for High priority, and 72 hours for Medium/Low priority. Overdue complaints are automatically escalated.',
                draft: null
            });
        }

        if (
            lower.includes('anonymous') ||
            lower.includes('gumnam') ||
            lower.includes('identity')
        ) {
            return res.status(200).json({
                success: true,
                mode: 'qa',
                reply: isHindi
                    ? 'हाँ! आप "गुमनाम रूप से शिकायत दर्ज करें" टॉगल ऑन करके शिकायत दर्ज कर सकते हैं। एडमिन को आपका नाम, ईमेल या फ़ोन नहीं दिखेगा, लेकिन आप फिर भी अपनी शिकायत ट्रैक कर पाएंगे।'
                    : 'Yes! Enable the "Submit Anonymously" switch on the form. Your name, email, and phone are hidden from administrators while you can still track progress in My Complaints.',
                draft: null
            });
        }

        const detectedCategory = categorizeComplaint(combinedInput, '');
        const detectedPriority = detectPriority(combinedInput, '');

        // Match an active department from DB if available
        const activeDepts = await Department.find({ isActive: true }).select('name');
        const deptHint = CATEGORY_TO_DEPT_HINT[detectedCategory] || '';
        const matchedDept =
            activeDepts.find((d) =>
                d.name.toLowerCase().includes(deptHint.toLowerCase())
            )?.name || '';

        // Polish Title & Structured Description
        const cleanedSource = (prompt || description || title).trim();
        const shortSnippet =
            cleanedSource.length > 65
                ? `${cleanedSource.slice(0, 62).trim()}...`
                : cleanedSource;

        const suggestedTitle =
            title.trim().length >= 5
                ? title.trim()
                : `${detectedCategory}: ${shortSnippet}`;

        const locationLine = location.trim()
            ? `Location: ${location.trim()}.`
            : 'Location: [Please add exact street/landmark or use Live GPS].';

        const suggestedDescription = isHindi
            ? `${cleanedSource}\n\nश्रेणी: ${detectedCategory}\nप्राथमिकता: ${detectedPriority}\n${locationLine}\nकृपया शीघ्र निरीक्षण और समाधान की कार्यवाही करें।`
            : `${cleanedSource}\n\nCategory: ${detectedCategory}\nAssessed Priority: ${detectedPriority}\n${locationLine}\nRequesting prompt inspection and resolution from the concerned department.`;

        const missingTips = [];
        if (!location.trim()) {
            missingTips.push(
                isHindi
                    ? 'सटीक स्थान या लाइव GPS लोकेशन जोड़ें।'
                    : 'Add an exact street/landmark or capture Live GPS Location.'
            );
        }
        if (cleanedSource.length < 25) {
            missingTips.push(
                isHindi
                    ? 'समस्या कितने समय से है और इसका प्रभाव क्या है, यह जोड़ें।'
                    : 'Mention how long the issue has persisted and who is affected.'
            );
        }
        missingTips.push(
            isHindi
                ? 'तेज़ सत्यापन के लिए एक स्पष्ट फोटो संलग्न करें।'
                : 'Attach a clear photo for faster verification and AI Truth Checking.'
        );

        return res.status(200).json({
            success: true,
            mode: 'draft',
            reply: isHindi
                ? `मैंने आपकी शिकायत का विश्लेषण किया है: यह "${detectedCategory}" श्रेणी और "${detectedPriority}" प्राथमिकता के अंतर्गत आती है।`
                : `I analyzed your issue as "${detectedCategory}" with "${detectedPriority}" priority. You can apply the polished draft below directly to your form.`,
            draft: {
                title: suggestedTitle.slice(0, 100),
                description: suggestedDescription.slice(0, 1000),
                category: detectedCategory,
                priority: detectedPriority,
                department: matchedDept
            },
            missingTips
        });
    } catch (error) {
        console.error('AI Assistant Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'AI Assistant could not process your request'
        });
    }
};

// 2. AI Predictive Analytics (Admin)
const getPredictiveAnalytics = async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .select('trackingId title category department location status priority isEscalated createdAt updatedAt')
            .sort({ createdAt: 1 });

        const now = new Date();
        const monthlyBuckets = new Map();

        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            monthlyBuckets.set(key, 0);
        }

        const categoryStats = new Map();
        const locationRiskMap = new Map();
        const slaRiskList = [];

        const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
        const sixtyDaysAgo = Date.now() - 60 * 24 * 60 * 60 * 1000;

        for (const item of complaints) {
            const created = new Date(item.createdAt);
            const monthKey = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}`;
            if (monthlyBuckets.has(monthKey)) {
                monthlyBuckets.set(monthKey, monthlyBuckets.get(monthKey) + 1);
            }

            const cat = item.category || 'Other';
            if (!categoryStats.has(cat)) {
                categoryStats.set(cat, {
                    category: cat,
                    total: 0,
                    recent30: 0,
                    prev30: 0,
                    unresolved: 0
                });
            }
            const cStat = categoryStats.get(cat);
            cStat.total += 1;
            if (created.getTime() >= thirtyDaysAgo) cStat.recent30 += 1;
            else if (created.getTime() >= sixtyDaysAgo) cStat.prev30 += 1;

            if (item.status === 'Pending' || item.status === 'In Progress') {
                cStat.unresolved += 1;

                // Check SLA risk (>70% of SLA elapsed)
                const prio = item.priority || 'Medium';
                const slaHours = SLA_HOURS[prio] || 72;
                const elapsedHours = (Date.now() - created.getTime()) / 3600000;
                const slaProgress = Math.round((elapsedHours / slaHours) * 100);

                if (slaProgress >= 70) {
                    slaRiskList.push({
                        _id: item._id,
                        trackingId: item.trackingId,
                        title: item.title,
                        category: cat,
                        priority: prio,
                        status: item.status,
                        slaProgress: Math.min(999, slaProgress),
                        isEscalated: Boolean(item.isEscalated)
                    });
                }
            }

            const loc = (item.location || 'Unknown').trim();
            locationRiskMap.set(loc, (locationRiskMap.get(loc) || 0) + 1);
        }

        const monthlyTrend = Array.from(monthlyBuckets.entries()).map(([month, count]) => ({
            month,
            count
        }));

        // Simple weighted moving average + trend projection for next month
        const counts = monthlyTrend.map((m) => m.count);
        const lastMonth = counts[counts.length - 1] || 0;
        const prevMonth = counts[counts.length - 2] || 0;
        const recentAvg =
            counts.slice(-3).reduce((sum, v) => sum + v, 0) /
            Math.max(1, counts.slice(-3).length);

        const delta = lastMonth - prevMonth;
        const predictedNextMonth = Math.max(0, Math.round(recentAvg + delta * 0.35));
        const growthPercent =
            prevMonth > 0
                ? Math.round(((lastMonth - prevMonth) / prevMonth) * 100)
                : lastMonth > 0
                    ? 100
                    : 0;

        const categoryForecasts = Array.from(categoryStats.values())
            .map((c) => {
                const trendDelta = c.recent30 - c.prev30;
                const riskLevel =
                    c.unresolved >= 5 || trendDelta >= 3
                        ? 'High'
                        : c.unresolved >= 2 || trendDelta > 0
                            ? 'Medium'
                            : 'Low';
                return {
                    ...c,
                    trendDelta,
                    riskLevel
                };
            })
            .sort((a, b) => b.recent30 - a.recent30 || b.unresolved - a.unresolved);

        const topRiskLocations = Array.from(locationRiskMap.entries())
            .map(([location, count]) => ({ location, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        slaRiskList.sort((a, b) => b.slaProgress - a.slaProgress);

        const recommendations = [];
        if (categoryForecasts[0] && categoryForecasts[0].unresolved > 0) {
            recommendations.push(
                `Prioritize "${categoryForecasts[0].category}" — highest active backlog (${categoryForecasts[0].unresolved} open complaints).`
            );
        }
        if (slaRiskList.length > 0) {
            recommendations.push(
                `${slaRiskList.length} active complaint(s) have crossed 70% of their SLA window and need immediate assignment.`
            );
        }
        if (growthPercent > 15) {
            recommendations.push(
                `Complaint volume grew by ${growthPercent}% vs last month; allocate extra field capacity.`
            );
        }
        if (recommendations.length === 0) {
            recommendations.push(
                'Complaint volume and SLA compliance are currently within normal operating thresholds.'
            );
        }

        return res.status(200).json({
            success: true,
            forecast: {
                predictedNextMonth,
                currentMonthCount: lastMonth,
                growthPercent,
                trendDirection:
                    growthPercent > 5 ? 'Increasing' : growthPercent < -5 ? 'Decreasing' : 'Stable'
            },
            monthlyTrend,
            categoryForecasts,
            topRiskLocations,
            slaRiskList: slaRiskList.slice(0, 10),
            recommendations
        });
    } catch (error) {
        console.error('AI Predictive Analytics Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Unable to generate AI predictive analytics'
        });
    }
};

// 3. AI Resolution Truth Checker
const checkResolutionTruth = async (req, res) => {
    try {
        const { id } = req.params;
        const complaint = await Complaint.findById(id);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: 'Complaint not found'
            });
        }

        if (
            req.user.role !== 'admin' &&
            String(complaint.user) !== String(req.user.id)
        ) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to inspect this complaint'
            });
        }

        const checks = [];
        let score = 0;

        // Check 1: Resolved status
        const isResolved = complaint.status === 'Resolved';
        if (isResolved) {
            score += 20;
            checks.push({
                label: 'Status marked Resolved',
                passed: true,
                detail: 'Complaint is marked as Resolved in the system.'
            });
        } else {
            checks.push({
                label: 'Status marked Resolved',
                passed: false,
                detail: `Current status is "${complaint.status}".`
            });
        }

        // Check 2: After-resolution image exists
        const hasAfterImage = Boolean(complaint.resolutionImage);
        let afterFileExists = false;
        let afterFileSize = 0;

        if (hasAfterImage) {
            const filePath = path.join(
                __dirname,
                '../uploads',
                path.basename(complaint.resolutionImage)
            );
            if (fs.existsSync(filePath)) {
                afterFileExists = true;
                afterFileSize = fs.statSync(filePath).size;
            }
        }

        if (hasAfterImage && afterFileExists && afterFileSize > 1024) {
            score += 35;
            checks.push({
                label: 'After-Resolution Photo Evidence',
                passed: true,
                detail: 'Valid after-resolution image uploaded and verified on server.'
            });
        } else if (hasAfterImage) {
            score += 15;
            checks.push({
                label: 'After-Resolution Photo Evidence',
                passed: false,
                detail: 'Resolution image reference exists, but file could not be verified.'
            });
        } else {
            checks.push({
                label: 'After-Resolution Photo Evidence',
                passed: false,
                detail: 'No after-resolution photo was uploaded by the administrator.'
            });
        }

        // Check 3: Before vs After uniqueness
        if (hasAfterImage && complaint.image) {
            const sameFile =
                path.basename(complaint.image) ===
                path.basename(complaint.resolutionImage);
            if (!sameFile) {
                score += 15;
                checks.push({
                    label: 'Before & After Distinctness',
                    passed: true,
                    detail: 'After image is distinct from the original reported image.'
                });
            } else {
                checks.push({
                    label: 'Before & After Distinctness',
                    passed: false,
                    detail: 'After image appears identical to the original Before image.'
                });
            }
        } else if (hasAfterImage) {
            score += 10;
            checks.push({
                label: 'Before & After Distinctness',
                passed: true,
                detail: 'After-resolution photo provided (no Before photo was attached).'
            });
        }

        // Check 4: Resolution timeline plausibility (>= 2 minutes)
        const resolutionMinutes =
            complaint.createdAt && complaint.updatedAt
                ? Math.round(
                      (new Date(complaint.updatedAt) - new Date(complaint.createdAt)) /
                          60000
                  )
                : 0;

        if (isResolved && resolutionMinutes >= 2) {
            score += 15;
            checks.push({
                label: 'Resolution Timeline Plausibility',
                passed: true,
                detail: `Resolved in ${
                    resolutionMinutes >= 60
                        ? `${(resolutionMinutes / 60).toFixed(1)} hours`
                        : `${resolutionMinutes} minutes`
                }.`
            });
        } else {
            checks.push({
                label: 'Resolution Timeline Plausibility',
                passed: false,
                detail: isResolved
                    ? 'Marked resolved within 2 minutes of creation — unusually fast.'
                    : 'Awaiting resolution completion.'
            });
        }

        // Check 5: Citizen satisfaction / no reopen
        if ((complaint.reopenCount || 0) === 0 && (!complaint.rating || complaint.rating >= 3)) {
            score += 15;
            checks.push({
                label: 'Citizen Trust Signal',
                passed: true,
                detail: complaint.rating
                    ? `Citizen rated resolution ${complaint.rating}/5.`
                    : 'No reopen disputes recorded.'
            });
        } else {
            checks.push({
                label: 'Citizen Trust Signal',
                passed: false,
                detail:
                    complaint.reopenCount > 0
                        ? `Complaint was reopened ${complaint.reopenCount} time(s).`
                        : `Low citizen rating (${complaint.rating}/5).`
            });
        }

        const finalScore = Math.min(100, score);
        let verdict = 'Unverified / Needs Proof';
        if (finalScore >= 75) verdict = 'Verified Resolution';
        else if (finalScore >= 45) verdict = 'Partially Verified';

        return res.status(200).json({
            success: true,
            truthCheck: {
                score: finalScore,
                verdict,
                checks
            }
        });
    } catch (error) {
        console.error('AI Truth Checker Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Unable to run AI Resolution Truth Checker'
        });
    }
};

// 4. AI Civic Memory
const getCivicMemory = async (req, res) => {
    try {
        const query = String(req.query.q || '').trim();

        const complaints = await Complaint.find()
            .select('trackingId title category description department location status priority rating createdAt updatedAt')
            .sort({ createdAt: -1 })
            .limit(400);

        // Recurring area + category patterns
        const patternMap = new Map();

        for (const item of complaints) {
            const loc = normalizeText(item.location || 'unknown');
            const cat = item.category || 'Other';
            const key = `${loc}::${cat}`;

            if (!patternMap.has(key)) {
                patternMap.set(key, {
                    location: (item.location || 'Unknown Location').trim(),
                    category: cat,
                    occurrences: 0,
                    resolvedCount: 0,
                    resolutionHoursSum: 0,
                    lastReportedAt: item.createdAt
                });
            }

            const entry = patternMap.get(key);
            entry.occurrences += 1;
            if (item.status === 'Resolved') {
                entry.resolvedCount += 1;
                if (item.createdAt && item.updatedAt) {
                    entry.resolutionHoursSum += Math.max(
                        0,
                        (new Date(item.updatedAt) - new Date(item.createdAt)) / 3600000
                    );
                }
            }
        }

        const recurringPatterns = Array.from(patternMap.values())
            .filter((p) => p.occurrences >= 2)
            .map((p) => ({
                ...p,
                avgResolutionHours:
                    p.resolvedCount > 0
                        ? Number((p.resolutionHoursSum / p.resolvedCount).toFixed(1))
                        : null
            }))
            .sort((a, b) => b.occurrences - a.occurrences)
            .slice(0, 12);

        // Search historical civic resolutions / cases
        let searchResults = [];
        if (query) {
            searchResults = complaints
                .map((item) => {
                    const text = `${item.title} ${item.category} ${item.location} ${item.description || ''} ${item.department || ''}`;
                    const sim = jaccardSimilarity(query, text);
                    const directMatch = normalizeText(text).includes(normalizeText(query));
                    const relevance = directMatch ? Math.max(sim, 0.75) : sim;
                    return {
                        _id: item._id,
                        trackingId: item.trackingId,
                        title: item.title,
                        category: item.category,
                        department: item.department,
                        location: item.location,
                        status: item.status,
                        priority: item.priority || 'Medium',
                        rating: item.rating,
                        createdAt: item.createdAt,
                        relevanceScore: Math.round(relevance * 100)
                    };
                })
                .filter((r) => r.relevanceScore >= 20)
                .sort((a, b) => b.relevanceScore - a.relevanceScore)
                .slice(0, 12);
        } else {
            searchResults = complaints
                .filter((c) => c.status === 'Resolved')
                .slice(0, 8)
                .map((item) => ({
                    _id: item._id,
                    trackingId: item.trackingId,
                    title: item.title,
                    category: item.category,
                    department: item.department,
                    location: item.location,
                    status: item.status,
                    priority: item.priority || 'Medium',
                    rating: item.rating,
                    createdAt: item.createdAt,
                    relevanceScore: 100
                }));
        }

        return res.status(200).json({
            success: true,
            memorySummary: {
                totalHistoricalCases: complaints.length,
                resolvedCases: complaints.filter((c) => c.status === 'Resolved').length,
                recurringHotspotPatterns: recurringPatterns.length
            },
            recurringPatterns,
            searchResults
        });
    } catch (error) {
        console.error('AI Civic Memory Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Unable to query AI Civic Memory'
        });
    }
};

// 5. Global Help Chatbot (Guest, User & Admin)
const helpChatbot = async (req, res) => {
    try {
        const {
            message = '',
            role = 'guest',
            language = 'en'
        } = req.body;

        const isHindi = String(language).startsWith('hi');
        const query = normalizeText(message);

        if (!query) {
            return res.status(400).json({
                success: false,
                message: isHindi
                    ? 'कृपया अपना सवाल लिखें।'
                    : 'Please type a question.'
            });
        }

        const isAdmin = role === 'admin';
        const isLoggedIn = role === 'user' || role === 'admin';

        let reply = '';
        let actions = [];

        if (
            query.includes('submit') ||
            query.includes('file') ||
            query.includes('new complaint') ||
            query.includes('shikayat') ||
            query.includes('darj') ||
            query.includes('gps') ||
            query.includes('voice')
        ) {
            reply = isHindi
                ? 'नई शिकायत दर्ज करने के लिए "Submit Complaint" पेज पर जाएं। आप AI Assistant से ड्राफ्ट बनवा सकते हैं, बोलकर (Voice) लिख सकते हैं, Live GPS लोकेशन जोड़ सकते हैं, और चाहें तो गुमनाम (Anonymous) रूप से भी सबमिट कर सकते हैं।'
                : 'To submit a complaint, open Submit Complaint. You can use the AI Complaint Assistant to draft it, speak via Voice Complaint, attach Live GPS Location, and enable Submit Anonymously if you want your identity hidden.';
            if (role === 'user') {
                actions = [{ label: isHindi ? 'शिकायत दर्ज करें' : 'Submit Complaint', path: '/submit-complaint' }];
            } else if (!isLoggedIn) {
                actions = [{ label: isHindi ? 'लॉगिन करें' : 'Login to Submit', path: '/login' }];
            }
        } else if (
            query.includes('track') ||
            query.includes('status') ||
            query.includes('truth') ||
            query.includes('before') ||
            query.includes('after')
        ) {
            reply = isHindi
                ? 'अपनी शिकायत की स्थिति देखने के लिए Tracking ID से Track Complaint पेज का उपयोग करें। हल होने के बाद आप Complaint Details में Before & After फोटो और AI Truth Check भी देख सकते हैं।'
                : 'You can track progress using your Tracking ID on Track Complaint or My Complaints. Once resolved, open Complaint Details to view Before & After photos and run the AI Resolution Truth Checker.';
            if (role === 'user') {
                actions = [
                    { label: isHindi ? 'शिकायत ट्रैक करें' : 'Track Complaint', path: '/track-complaint' },
                    { label: isHindi ? 'मेरी शिकायतें' : 'My Complaints', path: '/my-complaints' }
                ];
            }
        } else if (
            query.includes('reopen') ||
            query.includes('rating') ||
            query.includes('feedback') ||
            query.includes('star')
        ) {
            reply = isHindi
                ? 'यदि कोई शिकायत "Resolved" हो गई है लेकिन समस्या ठीक नहीं हुई, तो Complaint Details पेज पर जाकर आप 1-5 स्टार रेटिंग दे सकते हैं या कारण लिखकर शिकायत को Reopen कर सकते हैं।'
                : 'On any Resolved complaint inside Complaint Details, you can submit a 1–5 star rating & feedback, or click "Reopen Resolved Complaint" with a reason to escalate it back to Pending.';
            if (role === 'user') {
                actions = [{ label: isHindi ? 'मेरी शिकायतें' : 'My Complaints', path: '/my-complaints' }];
            }
        } else if (
            query.includes('nearby') ||
            query.includes('alert') ||
            query.includes('aas-pas') ||
            query.includes('aaspas')
        ) {
            reply = isHindi
                ? 'आस-पास की सक्रिय शिकायतें देखने के लिए User Dashboard पर "Nearby Complaint Alerts" सेक्शन में दायरा (2–25 km) चुनें और "Check Nearby Alerts" पर क्लिक करें।'
                : 'On your User Dashboard, use "Nearby Complaint Alerts" to scan active GPS-tagged complaints within 2–25 km of your current location.';
            if (role === 'user') {
                actions = [{ label: 'User Dashboard', path: '/user-dashboard' }];
            }
        } else if (
            query.includes('escalat') ||
            query.includes('sla') ||
            query.includes('overdue')
        ) {
            reply = isHindi
                ? 'SLA नियम: Critical शिकायतें 12 घंटे, High 24 घंटे, और Medium/Low 72 घंटे बाद अपने-आप एस्केलेट हो जाती हैं और एडमिन व यूज़र को Escalation Alert भेजा जाता है।'
                : 'Automatic Escalation triggers after 12h (Critical), 24h (High), or 72h (Medium/Low) if unresolved. Both admins and the citizen receive Escalation Alerts.';
            if (isAdmin) {
                actions = [
                    { label: 'Admin Dashboard', path: '/admin-dashboard' },
                    { label: 'Manage Complaints', path: '/manage-complaints' }
                ];
            }
        } else if (
            query.includes('report') ||
            query.includes('csv') ||
            query.includes('monthly')
        ) {
            reply = isHindi
                ? 'एडमिन "Monthly Reports" पेज से किसी भी महीने की शिकायत रिपोर्ट देख सकते हैं और CSV या Print/PDF में डाउनलोड कर सकते हैं।'
                : 'Admins can open Monthly Reports from the sidebar to view monthly breakdowns by category and department, and export CSV or print reports.';
            if (isAdmin) {
                actions = [{ label: 'Monthly Reports', path: '/monthly-reports' }];
            }
        } else if (
            query.includes('heatmap') ||
            query.includes('hotspot') ||
            query.includes('density')
        ) {
            reply = isHindi
                ? 'Complaint Heatmap पेज पर एडमिन अधिक शिकायत वाले क्षेत्रों (Hotspots) और GPS घनत्व मानचित्र को स्टेटस व श्रेणी के अनुसार फ़िल्टर करके देख सकते हैं।'
                : 'Complaint Heatmap visualizes GPS-tagged complaint density and ranks high-complaint area hotspots with status and category filters.';
            if (isAdmin) {
                actions = [{ label: 'Complaint Heatmap', path: '/complaint-heatmap' }];
            }
        } else if (
            query.includes('department') ||
            query.includes('performance') ||
            query.includes('score')
        ) {
            reply = isHindi
                ? 'Department Management में हर विभाग का Performance Score (0–100%), हल की गई शिकायतें, और औसत समाधान समय दिखता है।'
                : 'Department Management tracks each department’s Performance Score (0–100%) based on resolution rate and average resolution speed.';
            if (isAdmin) {
                actions = [{ label: 'Department Management', path: '/department-management' }];
            }
        } else if (
            query.includes('predict') ||
            query.includes('forecast') ||
            query.includes('analytics') ||
            query.includes('memory')
        ) {
            reply = isHindi
                ? 'AI Predictive Analytics अगले महीने की शिकायतों का अनुमान और SLA जोखिम दिखाता है, जबकि AI Civic Memory पुरानी शिकायतों और बार-बार होने वाली समस्याओं को खोजने में मदद करता है।'
                : 'AI Predictive Analytics forecasts next-month volume and SLA risks (Admin), while AI Civic Memory lets both Citizens and Admins search historical resolutions and recurring patterns.';
            if (isAdmin) {
                actions = [
                    { label: 'AI Predictive Analytics', path: '/ai-predictive-analytics' },
                    { label: 'AI Civic Memory', path: '/ai-civic-memory' }
                ];
            } else if (isLoggedIn) {
                actions = [{ label: 'AI Civic Memory', path: '/ai-civic-memory' }];
            }
        } else if (
            query.includes('setting') ||
            query.includes('password') ||
            query.includes('language') ||
            query.includes('hindi') ||
            query.includes('english')
        ) {
            reply = isHindi
                ? 'Settings पेज से आप भाषा (English/हिन्दी), नोटिफिकेशन प्राथमिकताएं और अपना पासवर्ड बदल सकते हैं।'
                : 'In Settings, you can switch language (English/Hindi), manage notification preferences, and change your password.';
            if (isLoggedIn) {
                actions = [{ label: isHindi ? 'सेटिंग्स' : 'Open Settings', path: '/settings' }];
            }
        } else if (
            query.includes('register') ||
            query.includes('login') ||
            query.includes('account')
        ) {
            reply = isHindi
                ? 'CivicCare का उपयोग करने के लिए Register पेज से अकाउंट बनाएं या Login करें। पहले सफल लॉगिन पर आपको Welcome Email भी मिलेगा।'
                : 'Create an account on the Register page or sign in on Login. New users receive a Welcome Email on their first successful login.';
            if (!isLoggedIn) {
                actions = [
                    { label: isHindi ? 'लॉगिन' : 'Login', path: '/login' },
                    { label: isHindi ? 'रजिस्टर' : 'Register', path: '/register' }
                ];
            }
        } else {
            reply = isHindi
                ? isAdmin
                    ? 'नमस्ते एडमिन! मैं शिकायत प्रबंधन, Escalation Alerts, Department Performance Score, Monthly Reports, Complaint Heatmap, और AI Analytics में आपकी मदद कर सकता हूँ।'
                    : 'नमस्ते! मैं CivicCare Help Assistant हूँ। आप मुझसे शिकायत दर्ज करने, ट्रैक करने, AI Assistant, Nearby Alerts, Settings, या Reopen/Feedback के बारे में पूछ सकते हैं।'
                : isAdmin
                    ? 'Hello Admin! Ask me about Managing Complaints, Escalation Alerts, Department Performance Scores, Monthly Reports, Complaint Heatmap, AI Predictive Analytics, or Settings.'
                    : 'Hello! I am the CivicCare Help Assistant. Ask me about submitting a complaint, Live GPS, Anonymous mode, tracking status, Nearby Alerts, AI Civic Memory, or Settings.';

            if (isAdmin) {
                actions = [
                    { label: 'Manage Complaints', path: '/manage-complaints' },
                    { label: 'Monthly Reports', path: '/monthly-reports' },
                    { label: 'Complaint Heatmap', path: '/complaint-heatmap' }
                ];
            } else if (role === 'user') {
                actions = [
                    { label: 'Submit Complaint', path: '/submit-complaint' },
                    { label: 'Track Complaint', path: '/track-complaint' },
                    { label: 'Settings', path: '/settings' }
                ];
            } else {
                actions = [
                    { label: 'Login', path: '/login' },
                    { label: 'Register', path: '/register' },
                    { label: 'About CivicCare', path: '/about' }
                ];
            }
        }

        return res.status(200).json({
            success: true,
            reply,
            actions
        });
    } catch (error) {
        console.error('Help Chatbot Error:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Unable to process help request'
        });
    }
};

module.exports = {
    complaintAssistant,
    getPredictiveAnalytics,
    checkResolutionTruth,
    getCivicMemory,
    helpChatbot
};
