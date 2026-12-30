// © 2026 Cipher CTS. All Rights Reserved.
import FutureProductPage from "../components/FutureProductPage";

export default function Page() {
  return (
    <FutureProductPage
      slug="cipher-os"
      name="Cipher OS"
      title="CIPHER OS"
      status="COMING SOON"
      tagline="One Intelligence. Endless Possibilities."
      image={{
        src: "/cipher-os-concept.webp?v=dashboard-c3",
        alt: "Cipher OS concept dashboard with the armored Cipher logo, a floating modular cube, a navigation menu, Cipher Bot controls, system status, and the Intelligence Market",
        width: 1672,
        height: 941,
      }}
      description={[
        "Cipher OS is a next-generation intelligent operating environment designed to redefine how humans interact with artificial intelligence and technology.",
        "Built around a modular intelligence architecture, Cipher OS aims to bring intelligent assistants, autonomous systems, digital environments and robotics together within a single, unified ecosystem."
      ]}
      featureTitle="Designed for:"
      features={[
        "Local and privacy-focused artificial intelligence",
        "Downloadable, specialized intelligence",
        "Immersive 3D user interfaces",
        "Intelligent automation",
        "Remote robotic control and monitoring",
        "Seamless integration across digital and physical environments"
      ]}
      vision="More than an operating system, Cipher OS is being developed as the foundation for a new generation of intelligent technology."
      closing="The future of intelligence starts here."
      button="Join the Waitlist"
      disclaimer="Currently in development. Concept imagery represents the intended product vision. Features are subject to change."
    />
  );
}
