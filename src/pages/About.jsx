import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';

import {
  ShieldCheck,
  Target,
  Eye,
  Heart,
  Users,
  ClipboardCheck,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

import { Link } from 'react-router';

function About() {
  const { t } = useTranslation();

  const values = [
    {
      icon: <Target size={28} />,
      title: t('ourMissionTitle'),
      description: t('ourMissionDescription'),
      color: 'bg-[#F5D99B]',
      iconColor: 'text-[#80612D]'
    },
    {
      icon: <Eye size={28} />,
      title: t('ourVisionTitle'),
      description: t('ourVisionDescription'),
      color: 'bg-[#B9C9D8]',
      iconColor: 'text-[#405C76]'
    },
    {
      icon: <Heart size={28} />,
      title: t('ourValuesTitle'),
      description: t('ourValuesDescription'),
      color: 'bg-[#F4B8A4]',
      iconColor: 'text-[#985C49]'
    }
  ];

  const features = [
    t('featureEasyRegistration'),
    t('featureTransparentTracking'),
    t('featureDepartmentManagement'),
    t('featureAccessibleInterface')
  ];

  return (
    <div className="min-h-screen bg-[#FFF3E6] overflow-hidden">

      {/* HERO SECTION */}

      <section className="relative px-5 py-20 md:py-28">

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">

          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >

            <span className="inline-block bg-[#C8D9D0] text-[#355E4B] px-5 py-2 rounded-full text-sm font-semibold mb-6">
              💚 {t('aboutBadge')}
            </span>

            <h1 className="text-4xl md:text-6xl font-bold text-[#513B32] leading-tight mb-6">
              {t('aboutHeroTitle')}
              <span className="text-[#56816A]">
                {' '}{t('aboutHeroHighlight')}
              </span>
            </h1>

            <p className="text-[#806E62] text-lg leading-8 mb-8 max-w-xl">
              {t('aboutHeroDescription')}
            </p>

            <Link
              to="/register"
              className="inline-flex items-center gap-3 bg-[#355E4B] text-white px-7 py-4 rounded-2xl font-semibold hover:bg-[#284B3A] transition shadow-lg"
            >
              {t('getStarted')}
              <ArrowRight size={20} />
            </Link>

          </motion.div>

          {/* ILLUSTRATION CARD */}

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative"
          >

            <div className="bg-[#C8D9D0] rounded-[40px] p-8 md:p-12 text-center relative overflow-hidden">

              <div className="absolute top-5 right-8 text-4xl">
                ✨
              </div>

              <div className="absolute bottom-8 left-8 text-3xl">
                🌿
              </div>

              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="text-8xl md:text-9xl mb-6"
              >
                🏛️
              </motion.div>

              <h2 className="text-2xl md:text-3xl font-bold text-[#355E4B]">
                {t('digitalComplaintSolution')}
              </h2>

              <p className="text-[#54715F] mt-3">
                {t('simpleSecureTransparent')}
              </p>

              <div className="mt-8 bg-[#FFFDF9] rounded-2xl p-4 flex items-center gap-3 text-left shadow-sm">

                <div className="bg-[#F5D99B] p-3 rounded-xl">
                  <ShieldCheck className="text-[#765C2F]" />
                </div>

                <div>
                  <p className="font-bold text-[#513B32]">
                    {t('yourVoiceMatters')}
                  </p>

                  <p className="text-sm text-[#8A7569]">
                    {t('transparentSolutions')}
                  </p>
                </div>

              </div>

            </div>

          </motion.div>

        </div>

      </section>

      {/* WHO WE ARE */}

      <section className="py-20 px-5">

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">

          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-[#F4B8A4] rounded-[35px] p-10 md:p-14 text-center"
          >

            <div className="text-8xl mb-5">
              👩🏻‍💻
            </div>

            <h3 className="text-2xl font-bold text-[#513B32]">
              {t('betterWayRaiseVoice')}
            </h3>

            <p className="text-[#765447] mt-4 leading-7">
              {t('everyComplaintMatters')}
            </p>

          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >

            <span className="text-[#56816A] font-semibold">
              {t('whoWeAreLabel')}
            </span>

            <h2 className="text-3xl md:text-4xl font-bold text-[#513B32] mt-3 mb-6">
              {t('connectedCommunity')}
            </h2>

            <p className="text-[#806E62] leading-8 mb-5">
              {t('whoWeAreDescription')}
            </p>

            <p className="text-[#806E62] leading-8 mb-7">
              {t('whoWeAreGoal')}
            </p>

            <div className="space-y-4">

              {features.map((feature, index) => (

                <div key={index} className="flex items-center gap-3">

                  <CheckCircle2
                    size={21}
                    className="text-[#56816A] shrink-0"
                  />

                  <span className="text-[#513B32] font-medium">
                    {feature}
                  </span>

                </div>

              ))}

            </div>

          </motion.div>

        </div>

      </section>

      {/* MISSION, VISION AND VALUES */}

      <section className="bg-[#FFFDF9] py-20 px-5">

        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-14">

            <span className="text-[#56816A] font-semibold">
              {t('whatDrivesUs')}
            </span>

            <h2 className="text-3xl md:text-4xl font-bold text-[#513B32] mt-3">
              {t('missionVisionValues')}
            </h2>

            <p className="text-[#8A7569] mt-4 max-w-2xl mx-auto">
              {t('missionVisionDescription')}
            </p>

          </div>

          <div className="grid md:grid-cols-3 gap-7">

            {values.map((value, index) => (

              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                whileHover={{ y: -8 }}
                className="bg-[#FFF9F3] border border-[#EADCCF] rounded-3xl p-8 shadow-sm hover:shadow-lg transition"
              >

                <div className={`${value.color} ${value.iconColor} w-16 h-16 rounded-2xl flex items-center justify-center mb-6`}>
                  {value.icon}
                </div>

                <h3 className="text-2xl font-bold text-[#513B32] mb-4">
                  {value.title}
                </h3>

                <p className="text-[#806E62] leading-7">
                  {value.description}
                </p>

              </motion.div>

            ))}

          </div>

        </div>

      </section>

      {/* HOW WE HELP */}

      <section className="py-20 px-5">

        <div className="max-w-6xl mx-auto bg-[#C8D9D0] rounded-[35px] p-8 md:p-14 text-center">

          <div className="flex justify-center mb-5">
            <div className="bg-[#FFFDF9] p-4 rounded-2xl">
              <ClipboardCheck
                size={35}
                className="text-[#355E4B]"
              />
            </div>
          </div>

          <h2 className="text-3xl md:text-4xl font-bold text-[#355E4B] mb-5">
            {t('togetherMakeDifference')}
          </h2>

          <p className="text-[#54715F] max-w-2xl mx-auto leading-8 mb-8">
            {t('joinCommunityDescription')}
          </p>

          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-[#355E4B] text-white px-8 py-4 rounded-2xl font-semibold hover:bg-[#284B3A] transition shadow-md"
          >
            {t('joinCivicCare')}
            <Users size={19} />
          </Link>

        </div>

      </section>

    </div>
  );
}

export default About;