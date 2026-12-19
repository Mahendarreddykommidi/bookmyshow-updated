
const Footer = () => {
    const linkSections = [
        {
            title: "Quick Links",
            links: ["Home", "Best Sellers", "Offers & Deals", "Contact Us", "FAQs"]
        },
        {
            title: "Need Help?",
            links: ["Delivery Information", "Return & Refund Policy", "Payment Methods", "Track your Order", "Contact Us"]
        },
        {
            title: "Follow Us",
            links: ["Instagram", "Twitter", "Facebook", "YouTube"]
        }
    ];

    return (
        <div className="mt-auto border-t border-white/[0.08] bg-[#07080C] px-6 md:px-16 lg:px-24 xl:px-32 text-zinc-400">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start justify-between gap-12 py-12 border-b border-white/[0.07]">
                <div>
                  <img
                    src="https://cdn.prod.website-files.com/600ee75084e3fe0e5731624c/65b6384089ec9e265952391f_bookmyshow-logo-vector-removebg-preview%20(1).png"
                    alt="BookMyShow"
                    referrerPolicy="no-referrer"
                    className="w-36 brightness-0 invert opacity-90"
                  />

                    <p className="max-w-[380px] mt-5 text-sm leading-relaxed text-zinc-400">Lorem ipsum dolor sit amet consectetur, adipisicing elit. Rerum unde quaerat eveniet cumque accusamus atque qui error quo enim fugiat?</p>
                </div>
                <div className="flex flex-wrap justify-between w-full md:w-[48%] gap-8">
                    {linkSections.map((section, index) => (
                        <div key={index}>
                            <h3 className="font-semibold text-sm tracking-wide text-zinc-100 md:mb-4 mb-2.5">{section.title}</h3>
                            <ul className="text-sm space-y-2">
                                {section.links.map((link, i) => (
                                    <li key={i}>
                                        <a href="#" className="text-zinc-400 hover:text-white transition-colors duration-150">{link}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
            <p className="py-5 text-center text-xs md:text-sm text-zinc-500">
                Copyright 2025 © PrebuiltUI All Right Reserved.
            </p>
        </div>
    );
};
export default Footer