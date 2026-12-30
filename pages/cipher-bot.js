// © 2026 Cipher CTS. All Rights Reserved.
import FutureProductPage from "../components/FutureProductPage";

export default function Page() {
  return (
    <FutureProductPage
      slug="cipher-bot"
      name="Cipher Bot"
      title="CIPHER BOT"
      status="IN DEVELOPMENT"
      tagline="Intelligence Given Form."
      image={{
        src: "/cipher-bot-robot.webp",
        alt: "Cipher Bot concept: a standing humanoid robot, the sequence showing it folding down, and the folded disc",
        width: 1672,
        height: 941,
      }}
      description={[
        "Cipher Bot is a next-generation autonomous robotic platform being developed to bring artificial intelligence into the physical world.",
        "Featuring an innovative mechanical origami design, Cipher Bot is envisioned to transform between a fully deployed robotic assistant and a compact, collapsible resting configuration.",
        "Powered by the developing Cipher OS ecosystem, Cipher Bot is designed around adaptability, modular intelligence and everyday assistance."
      ]}
      featureTitle="Envisioned capabilities:"
      features={[
        "Intelligent household assistance",
        "Downloadable skills and specialized intelligence",
        "Autonomous task execution",
        "Remote interaction and monitoring",
        "Compact, collapsible mechanical architecture",
        "Adaptable residential and commercial applications"
      ]}
      vision="Our vision is to create a robotic companion that adapts to your environment, your needs and your everyday life."
      closing="Beyond artificial intelligence. Into physical reality."
      button="Join the Priority Waitlist"
      disclaimer="Currently in research and development. Concept imagery represents the intended design. Final specifications, pricing and availability have not been announced."
    />
  );
}
