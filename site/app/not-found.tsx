import Link from "next/link";

export default function NotFound() {
  return <div className="lost"><h1>Nothing on this film</h1><p>That page does not exist. <Link href="/collection">See the collection</Link></p></div>;
}
