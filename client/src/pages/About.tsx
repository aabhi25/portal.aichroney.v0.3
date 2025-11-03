import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, Building2 } from "lucide-react";

interface AboutData {
  name: string;
  description: string;
}

export default function About() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [description, setDescription] = useState("");

  const { data: aboutData, isLoading } = useQuery<AboutData>({
    queryKey: ["/api/about"],
  });

  // Update description when data loads
  useEffect(() => {
    if (aboutData?.description) {
      setDescription(aboutData.description);
    }
  }, [aboutData]);

  const updateMutation = useMutation({
    mutationFn: async (newDescription: string) => {
      const response = await fetch("/api/about", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ description: newDescription }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update description");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/about"] });
      toast({
        title: "Success",
        description: "Company description updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateMutation.mutate(description);
  };

  if (isLoading) {
    return (
      <div className="flex-1 overflow-auto bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto bg-gray-50">
      <div className="container mx-auto p-4 md:p-6 max-w-7xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-purple-600" />
            About Your Company
          </h1>
          <p className="text-gray-600 mt-2">
            Update your company description to help Chroney AI provide better context to customers
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{aboutData?.name}</CardTitle>
            <CardDescription>
              Describe what your company does, your products, services, and values. This helps the AI understand your business better.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Description
                </label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter a detailed description of your company, what you do, your mission, and what makes you unique..."
                  className="min-h-[300px] resize-none"
                />
                <p className="text-xs text-gray-500 mt-2">
                  {description.length} characters
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <p className="text-sm text-gray-600">
                  {updateMutation.isPending ? "Saving..." : "Make sure to save your changes"}
                </p>
                <Button
                  onClick={handleSave}
                  disabled={updateMutation.isPending || description === (aboutData?.description || "")}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                >
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">💡 Tips for a great description:</h3>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>Include your company's mission and vision</li>
            <li>Describe your main products or services</li>
            <li>Mention what makes you different from competitors</li>
            <li>Keep it conversational and easy to understand</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
