import { Link } from "react-router-dom";
import { MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFamilyCareArea } from "@/hooks/family/useFamilyCareArea";
import { usePublishedPosts } from "@/lib/blog/api";
import { localReading, readingPlace } from "@/lib/family/careLocation";

/** Only existing published content is recommended; nationwide support stays available. */
export function FamilyLocalSupport() {
  const { data: area } = useFamilyCareArea();
  const { data: posts = [] } = usePublishedPosts();
  const reading = localReading(posts, area ?? null).slice(0, 3);
  return (
    <section className="mt-8 border-y py-6 space-y-5">
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" />Care and support near you</h2>
          <p className="text-sm text-muted-foreground mt-1">{area?.community ? `${area.community}, ${area.region}. Local articles first, with nationwide support always available.` : "Where will your loved one receive care? Add their community to your care assessment."}</p>
        </div>
        <Button asChild variant="outline" size="sm"><Link to="/family/care-assessment?mode=edit">Edit care location</Link></Button>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" asChild><Link to="/services/elder-care">Care services across T&T</Link></Button>
        <Button variant="outline" asChild><Link to="/errands">Errands and home support</Link></Button>
        <Button variant="outline" asChild><Link to="/community">Community resources</Link></Button>
      </div>
      <p className="text-xs text-muted-foreground">Service coverage must be confirmed for your care address. These links do not confirm local availability.</p>
      {reading.length > 0 && <div className="grid gap-4 sm:grid-cols-3">
        {reading.map((post) => <Link key={post.id} to={`/blog/${post.slug}`} className="block border rounded-md overflow-hidden focus-visible:ring-2 focus-visible:ring-primary">
          {post.cover_image_url && <img src={post.cover_image_url} alt="" loading="lazy" className="aspect-video w-full object-cover" />}
          <div className="p-3 space-y-2"><p className="text-xs text-muted-foreground">{readingPlace(post) ? "Local reading" : "Across T&T"}</p><h3 className="font-medium">{post.title}</h3><span className="text-sm text-primary inline-flex items-center gap-1">Read article <ArrowRight className="h-3 w-3" /></span></div>
        </Link>)}
      </div>}
      <Button variant="ghost" asChild><Link to="/blog">All articles and resources <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
    </section>
  );
}