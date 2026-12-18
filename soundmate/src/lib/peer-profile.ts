import { peerCountryForDisplay, type PeerCountryPublic } from "@/lib/countries";
import { peerDisplayLabel } from "@/lib/peer-label";

export type PeerProfileRow = {
  display_name?: string | null;
  avatar_url?: string | null;
  country_code?: string | null;
  show_country_on_matches?: boolean | null;
};

export function mapPeerForClient(peer: PeerProfileRow | undefined | null): {
  display_name: string;
  avatar_url: string | null;
  country: PeerCountryPublic | null;
} {
  if (!peer) {
    return {
      display_name: "A fellow listener",
      avatar_url: null,
      country: null,
    };
  }
  return {
    display_name: peerDisplayLabel(peer.display_name),
    avatar_url: peer.avatar_url ?? null,
    country: peerCountryForDisplay(peer),
  };
}