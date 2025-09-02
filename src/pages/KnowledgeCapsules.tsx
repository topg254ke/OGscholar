import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OGHeader } from "@/components/og/OGHeader";
import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useWallet";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { 
  Award,
  ExternalLink,
  Calendar,
  FileText,
  Brain,
  Database,
  Coins,
  Trophy,
  Sparkles
} from "lucide-react";

interface KnowledgeCapsule {
  id: string;
  paper_id: string;
  summary_id: string;
  nft_token_id: number | null;
  contract_address: string | null;
  transaction_hash: string | null;
  mint_status: string;
  minted_at: string | null;
  created_at: string;
  paper: {
    title: string;
    authors: string[] | null;
    file_name: string;
  };
  summary: {
    abstract_summary: string | null;
    keywords: string[] | null;
    field_category: string | null;
  };
}

export default function KnowledgeCapsules() {
  const { user } = useAuth();
  const { isConnected } = useWallet();
  const navigate = useNavigate();
  const [capsules, setCapsules] = useState<KnowledgeCapsule[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCapsules = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('knowledge_capsules')
        .select(`
          *,
          paper:papers(*),
          summary:summaries(*)
        `)
        .eq('paper.user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching capsules:', error);
        return;
      }

      setCapsules(data as any || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCapsules();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <OGHeader />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to view your capsules</h1>
          <Button onClick={() => navigate('/auth')}>Sign In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <OGHeader />
      
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3">
              <Award className="h-8 w-8 text-accent" />
              Knowledge Capsules
            </h1>
            <p className="text-muted-foreground">
              Your minted NFTs representing processed academic knowledge
            </p>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Capsules</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-accent" />
                  <span className="text-2xl font-bold">{capsules.length}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Minted</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Coins className="h-5 w-5 text-green-500" />
                  <span className="text-2xl font-bold">
                    {capsules.filter(c => c.mint_status === 'completed').length}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-orange-500" />
                  <span className="text-2xl font-bold">
                    {capsules.filter(c => c.mint_status === 'pending').length}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" />
                  <span className="text-2xl font-bold">--</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Capsules Gallery */}
          {loading ? (
            <div className="text-center py-20">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="inline-block"
              >
                <Sparkles className="h-8 w-8 text-accent" />
              </motion.div>
              <p className="mt-4 text-muted-foreground">Loading your capsules...</p>
            </div>
          ) : capsules.length === 0 ? (
            <Card className="text-center py-20">
              <CardContent className="pt-6">
                <Award className="h-16 w-16 mx-auto mb-6 text-muted-foreground/50" />
                <h3 className="text-xl font-semibold mb-2">No Knowledge Capsules Yet</h3>
                <p className="text-muted-foreground mb-6">
                  Process your first research paper to create a Knowledge Capsule NFT
                </p>
                <Button onClick={() => navigate('/dashboard')}>
                  Upload Paper
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {capsules.map((capsule, index) => (
                <motion.div
                  key={capsule.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card className="h-full hover-glow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <div className="p-2 rounded-lg bg-accent/10">
                          <Award className="h-6 w-6 text-accent" />
                        </div>
                        <Badge variant={
                          capsule.mint_status === 'completed' ? 'default' :
                          capsule.mint_status === 'minting' ? 'secondary' : 'outline'
                        }>
                          {capsule.mint_status}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg line-clamp-2">
                        {capsule.paper?.title || 'Untitled Paper'}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {capsule.summary?.abstract_summary || 'AI-generated summary of research content'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Authors */}
                      {capsule.paper?.authors && capsule.paper.authors.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-1">Authors</p>
                          <p className="text-sm">{capsule.paper.authors.join(', ')}</p>
                        </div>
                      )}

                      {/* Keywords */}
                      {capsule.summary?.keywords && capsule.summary.keywords.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-2">Keywords</p>
                          <div className="flex flex-wrap gap-1">
                            {capsule.summary.keywords.slice(0, 4).map((keyword, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {keyword}
                              </Badge>
                            ))}
                            {capsule.summary.keywords.length > 4 && (
                              <Badge variant="outline" className="text-xs">
                                +{capsule.summary.keywords.length - 4} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Metadata */}
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(capsule.created_at).toLocaleDateString()}
                        </div>
                        {capsule.nft_token_id && (
                          <div className="flex items-center gap-1">
                            <Coins className="h-3 w-3" />
                            #{capsule.nft_token_id}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => navigate(`/processing/${capsule.paper_id}`)}
                        >
                          <FileText className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        {capsule.transaction_hash && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => window.open(`https://polygonscan.com/tx/${capsule.transaction_hash}`, '_blank')}
                          >
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {/* Create New Capsule CTA */}
          {capsules.length > 0 && (
            <Card className="mt-8 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Ready for More?</CardTitle>
                <CardDescription>
                  Process another research paper and expand your knowledge collection
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button onClick={() => navigate('/dashboard')}>
                  <Brain className="mr-2 h-4 w-4" />
                  Process New Paper
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}