import { redirect } from "next/navigation";

// Redirect to Requestor homepage
export default function HomePage() {
  redirect("./home/requestor");
}