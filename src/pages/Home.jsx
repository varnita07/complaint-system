import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  ClipboardList,
  CheckCircle2,
  Clock3,
  ArrowRight,
  FileText,
  Search,
  Bell,
  LockKeyhole,
  Users,
  HeartHandshake,
  Sparkles,
  MapPin,
  MessageCircle
} from 'lucide-react';

function Home() {
  const { t } = useTranslation();

  const stats = [
    { icon: ClipboardList, number: '1,250+', title: t('totalComplaintsStat'), color: '#C8D9D0' },
    { icon: CheckCircle2, number: '950+', title: t('resolvedComplaintsStat'), color: '#F5D99B' },
    { icon: Clock3, number: '200+', title: t('pendingComplaintsStat'), color: '#F4B8A4' },
    { icon: Users, number: '100+', title: t('inProgressStat'), color: '#B9C9D8' },
  ];

  const steps = [
    ['01', t('stepCreateAccount'), t('stepCreateAccountDesc'), '👩🏻‍💻'],
    ['02', t('stepSubmitComplaint'), t('stepSubmitComplaintDesc'), '📝'],
    ['03', t('stepTrackProgress'), t('stepTrackProgressDesc'), '🔍'],
    ['04', t('stepGetResolution'), t('stepGetResolutionDesc'), '✨'],
  ];

  const features = [
    [FileText, t('easyComplaintSubmission'), t('easyComplaintSubmissionDesc'), '#C8D9D0'],
    [Search, t('realTimeTracking'), t('realTimeTrackingDesc'), '#B9C9D8'],
    [Bell, t('statusNotifications'), t('statusNotificationsDesc'), '#F5D99B'],
    [LockKeyhole, t('secureUserAccount'), t('secureUserAccountDesc'), '#F4B8A4'],
    [Clock3, t('quickManagement'), t('quickManagementDesc'), '#C8D9D0'],
    [HeartHandshake, t('citizenSupport'), t('citizenSupportDesc'), '#B9C9D8'],
  ];

  return (
    <div className="overflow-hidden bg-[#FFF3E6] text-[#513B32]">

      {/* HERO SECTION */}
      <section className="relative px-4 sm:px-6 py-10 sm:py-16 md:py-24">

        <div className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full bg-[#F4B8A4]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#C8D9D0]/50 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 md:gap-14 md:grid-cols-2">

          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C8D9D0] bg-[#FFFDF9] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#355E4B] shadow-sm">
              <Sparkles size={17} />
              {t('homeHeroBadge')}
            </span>

            <h1 className="mt-6 sm:mt-8 text-3xl sm:text-4xl font-extrabold leading-tight md:text-5xl lg:text-6xl">
              {t('heroLine1')}
              <span className="block text-[#355E4B]">{t('heroLine2')}</span>
              <span className="mt-2 block text-[#D58D77]">
                {t('heroLine3')}
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#78665D] md:text-lg">
              {t('heroDescription')}
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">

              <Link
                to="/submit-complaint"
                className="flex items-center justify-center gap-3 rounded-full bg-[#355E4B] px-8 py-4 font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#294938]"
              >
                {t('submitAComplaint')}
                <ArrowRight size={19} />
              </Link>

              <Link
                to="/my-complaints"
                className="flex items-center justify-center gap-3 rounded-full border-2 border-[#355E4B] bg-[#FFFDF9] px-8 py-4 font-bold text-[#355E4B] transition duration-300 hover:-translate-y-1 hover:bg-[#C8D9D0]"
              >
                <Search size={19} />
                {t('trackComplaintButton')}
              </Link>

            </div>

            <div className="mt-9 flex flex-wrap gap-5 text-sm font-medium text-[#78665D]">
              <span>✓ {t('easyToUse')}</span>
              <span>✓ {t('transparentProcess')}</span>
              <span>✓ {t('citizenFriendly')}</span>
            </div>
          </motion.div>

          {/* RIGHT ILLUSTRATION */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative mx-auto w-full max-w-lg"
          >

            <div className="relative rounded-3xl sm:rounded-[40px] bg-[#C8D9D0] p-4 sm:p-5 shadow-xl md:p-8">

              <div className="rounded-2xl sm:rounded-[30px] bg-[#FFFDF9] p-5 sm:p-6 shadow-sm md:p-8">

                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-[#B9C9D8] p-4 text-[#355E4B]">
                    <ShieldCheck size={32} />
                  </div>

                  <div>
                    <h2 className="text-xl font-extrabold">
                      {t('welcomeToCivicCare')}
                    </h2>
                    <p className="mt-1 text-sm text-[#927F73]">
                      {t('yourCityYourVoice')}
                    </p>
                  </div>
                </div>

                <div className="my-8 rounded-3xl bg-[#FFF3E6] p-6">

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#927F73]">
                        {t('yourComplaint')}
                      </p>
                      <h3 className="mt-1 text-lg font-extrabold">
                        {t('roadRepairRequest')}
                      </h3>
                    </div>

                    <div className="rounded-2xl bg-[#F4B8A4] p-3">
                      <MapPin size={25} />
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white p-4">
                    <div className="rounded-full bg-[#C8D9D0] p-3 text-[#355E4B]">
                      <CheckCircle2 size={23} />
                    </div>

                    <div>
                      <p className="font-bold text-[#355E4B]">
                        {t('complaintReceived')}
                      </p>
                      <p className="text-xs text-[#927F73]">
                        {t('requestSubmitted')}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="flex justify-between text-sm font-semibold">
                      <span>{t('resolutionProgress')}</span>
                      <span className="text-[#355E4B]">75%</span>
                    </div>

                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#E9E3D9]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '75%' }}
                        transition={{ duration: 1.5, delay: 0.5 }}
                        className="h-full rounded-full bg-[#6F9A7D]"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-between border-t border-[#E9E3D9] pt-5 text-xs">
                    <span className="font-semibold text-[#355E4B]">
                      ● {t('inProgress')}
                    </span>
                    <span className="text-[#927F73]">
                      CC-1025
                    </span>
                  </div>

                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-[#F4B8A4]/40 p-4">
                  <MessageCircle size={25} className="text-[#A96550]" />
                  <p className="text-sm font-semibold">
                    {t('helpMessage')}
                  </p>
                </div>

              </div>

              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -right-3 -top-5 rounded-2xl bg-[#F5D99B] p-4 text-3xl shadow-lg md:-right-5"
              >
                ✨
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -bottom-5 -left-3 rounded-2xl bg-[#F4B8A4] p-4 text-3xl shadow-lg md:-left-5"
              >
                💚
              </motion.div>

            </div>
          </motion.div>

        </div>
      </section>

      {/* STATISTICS */}
      <section className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10 text-center">
            <span className="font-bold tracking-widest text-[#6F9A7D]">
              {t('ourImpact')}
            </span>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              {t('makingDifference')}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {stats.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-3xl border border-[#E9E3D9] bg-[#FFFDF9] p-8 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  <div
                    className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: item.color }}
                  >
                    <Icon size={30} className="text-[#355E4B]" />
                  </div>

                  <h3 className="mt-5 text-3xl font-extrabold text-[#355E4B]">
                    {item.number}
                  </h3>

                  <p className="mt-2 text-sm font-medium text-[#927F73]">
                    {item.title}
                  </p>
                </motion.div>
              );
            })}

          </div>

          <p className="mt-5 text-center text-xs text-[#A9978C]">
            {t('sampleStatistics')}
          </p>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-[#C8D9D0]/40 px-4 sm:px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">
            <span className="font-bold tracking-widest text-[#355E4B]">
              {t('simpleProcess')}
            </span>

            <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">
              {t('howCivicCareWorks')}
            </h2>

            <p className="mt-4 text-[#78665D]">
              {t('fourSimpleSteps')}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">

            {steps.map((step) => (
              <motion.div
                key={step[0]}
                whileHover={{ y: -8 }}
                className="rounded-3xl border border-white bg-[#FFFDF9] p-7 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl font-extrabold text-[#B9C9D8]">
                    {step[0]}
                  </span>
                  <span className="text-4xl">{step[3]}</span>
                </div>

                <h3 className="mt-7 text-xl font-extrabold">
                  {step[1]}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#927F73]">
                  {step[2]}
                </p>
              </motion.div>
            ))}

          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="px-4 sm:px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">
            <span className="font-bold tracking-widest text-[#6F9A7D]">
              {t('ourFeatures')}
            </span>

            <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">
              {t('everythingOnePlace')}
            </h2>

            <p className="mt-4 text-[#927F73]">
              {t('featuresDescription')}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">

            {features.map((feature, index) => {
              const Icon = feature[0];

              return (
                <motion.div
                  key={index}
                  whileHover={{ y: -8 }}
                  className="rounded-3xl border border-[#E9E3D9] bg-[#FFFDF9] p-8 shadow-sm transition hover:shadow-xl"
                >
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: feature[3] }}
                  >
                    <Icon size={30} className="text-[#355E4B]" />
                  </div>

                  <h3 className="mt-6 text-xl font-extrabold">
                    {feature[1]}
                  </h3>

                  <p className="mt-3 leading-7 text-[#927F73]">
                    {feature[2]}
                  </p>
                </motion.div>
              );
            })}

          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="px-4 sm:px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl sm:rounded-[40px] bg-[#355E4B] px-5 sm:px-7 py-12 sm:py-16 text-center text-white shadow-xl md:px-16">

          <div className="mb-6 text-5xl">🌷</div>

          <h2 className="text-2xl sm:text-3xl font-extrabold md:text-5xl">
            {t('togetherBuildCity')}
            <span className="block text-[#F5D99B]">
              {t('betterCity')}
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl leading-8 text-white/80">
            {t('ctaDescription')}
          </p>

          <Link
            to="/submit-complaint"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#F5D99B] px-9 py-4 font-bold text-[#513B32] shadow-lg transition hover:-translate-y-1 hover:bg-[#FFF3E6]"
          >
            {t('submitYourComplaint')}
            <ArrowRight size={19} />
          </Link>

        </div>
      </section>

    </div>
  );
}

export default Home;