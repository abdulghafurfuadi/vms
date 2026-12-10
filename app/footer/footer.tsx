import Image from "next/image";
import "./footer.css";

// Shared footer component
export default function Footer() {
  return (
    <footer className="vms-footer">
      <div className="vms-footer-wave">
        <Image
          src="/footer.png"
          alt=""
          fill
          sizes="100vw"
          className="vms-footer-image"
          aria-hidden="true"
        />
      </div>
    </footer>
  );
}