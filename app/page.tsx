import { redirect } from "next/navigation";

// Redirect to Requestor homepage
export default function Home() {
  redirect("/home/requestor");
}