import React from 'react';
import { getPath } from '@/utils/helper';

const features = [
  {
    iconPath: '/icons/compliance icon.png',
    title: 'Fiat banking rails without the 12-month wait',
    description: 'FintecConnect provides pre-established banking relationships for fiat deposits and withdrawals — so your exchange users can fund their accounts via bank transfer, card, or open banking from day one.',
  },
  {
    iconPath: '/icons/flexible icon.png', 
    title: 'MPC custody that survives a hack attempt',
    description: 'Institutional-grade MPC custody with hot/warm/cold tiering protects user funds without a single point of key compromise. Proof-of-reserves reporting gives your users the transparency they demand.',
  },
  {
    iconPath: '/icons/cost icon.png', 
    title: 'Regulatory compliance from day one',
    description: 'Pre-certified KYC/KYB, FATF Travel Rule compliance, on-chain AML monitoring, and automated regulatory reporting — covering FCA, MiCA, VARA, and 20+ other jurisdictions. Launch compliant, stay compliant.',
  },
  {
    iconPath: '/icons/speed icon.png',
    title: 'Launch in 6–10 weeks',
    description: 'A complete regulated exchange infrastructure — fiat rails, MPC custody, KYC/KYB, AML, liquidity management, and regulatory reporting — deployable in 6–10 weeks. No multi-year build cycles.',
  },
];

const FeaturesSection = () => {
  return (
    <section className="bg-blue-50/40 py-16 md:py-24">
      <div className="w-full px-3 lg:px-6 max-w-[92.5%] mx-auto">
        
        <div className="mb-10 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
            Everything your crypto exchange needs. <br className="hidden md:inline" />
            One platform.
          </h2>
          
          <p className="mt-4 max-w-3xl text-base md:text-lg text-gray-600 leading-relaxed">
            Crypto exchanges that build on FintecConnect get the best of both worlds — without building either from scratch.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex flex-col h-full">
                <div className="mb-6">
                  <img 
                    src={getPath(feature.iconPath)} 
                    alt={`${feature.title} icon`} 
                    className="w-16 h-16 object-contain"
                  />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 text-base leading-relaxed flex-grow">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;