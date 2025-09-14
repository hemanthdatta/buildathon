import unittest
import json
from ad_generator import generate_advertisement # Assumes ad_generator.py is in the same directory

class TestAdGenerator(unittest.TestCase):
    """
    Test suite for the ad_generator script.
    
    This updated suite includes more robust checks for bilingual output,
    image prompt length, and platform-specific content.
    """

    def setUp(self):
        """Set up mock data for the tests."""
        self.policies_data = {
          "top_sellers": [
            {"policy_name": "Family Health Guard", "coverage": "5 Lakhs", "premium": "12,000/year", "sold_last_month": 78},
            {"policy_name": "Secure Term Life", "coverage": "1 Crore", "premium": "800/month", "sold_last_month": 45},
            {"policy_name": "Auto Safe Car Insurance", "coverage": "Comprehensive", "premium": "15,000/year", "sold_last_month": 32}
          ]
        }
        self.dashboard_data = {
          "most_viewed_page": "Family Health Guard",
          "highest_ctr_offer_banner": "20% Off First Premium on Health Plans"
        }
        self.leads_and_news_general = {
          "target_leads": [
            {"demographic": "Young Families (Age 28-40)", "primary_need": "Healthcare security"},
          ],
          "latest_news": "New network of 50+ hospitals added for cashless claims.",
          "current_offers": [
            "15% discount on 'Family Health Guard' for new customers this month.",
          ]
        }
        self.leads_and_news_regional = {
          "target_leads": [
            {"demographic": "Recent Homeowners in Mumbai", "primary_need": "Property and asset protection"}
          ],
          "latest_news": "New network of 50+ hospitals added in Mumbai for cashless claims.",
          "current_offers": [
            "15% discount on 'Family Health Guard' for new customers this month.",
          ]
        }
        print("\n" + "="*70 + "\nStarting New Test Case...\n" + "="*70)

    def test_output_format_and_content(self):
        """Test if the function returns two non-empty strings for prompt and caption."""
        print("\nRunning: test_output_format_and_content...")
        image_prompt, caption = generate_advertisement(
            self.policies_data, self.dashboard_data, self.leads_and_news_general, 'short', 'Facebook'
        )
        print(f"\n--- [OUTPUT] Image Prompt ---\n{image_prompt}")
        print(f"\n--- [OUTPUT] Caption ---\n{caption}\n")
        self.assertIsInstance(image_prompt, str)
        self.assertIsInstance(caption, str)
        self.assertTrue(len(image_prompt.strip()) > 10, "Image prompt should be a descriptive string.")
        self.assertTrue(len(caption.strip()) > 50, "Caption should not be empty.")
        print("✅ PASSED: Output format is correct and contains content.")

    def test_regional_language_generation(self):
        """Test if caption is generated in a regional language when cued."""
        print("\nRunning: test_regional_language_generation...")
        image_prompt, caption = generate_advertisement(
            self.policies_data, self.dashboard_data, self.leads_and_news_regional, 'medium', 'Facebook'
        )
        print(f"\n--- [OUTPUT] Regional Image Prompt ---\n{image_prompt}")
        print(f"\n--- [OUTPUT] Regional (English + Marathi) Caption ---\n{caption}\n")
        
        # Check for a few characters from the Devanagari script (used for Marathi)
        marathi_chars = ["मुं", "ब", "ई", "सु", "र", "क्षि", "त"] # Mu-m-ba-i, Su-ra-kshi-t (secure)
        contains_marathi = any(char in caption for char in marathi_chars)
        self.assertTrue(contains_marathi, "Caption should contain Marathi script when 'Mumbai' is mentioned.")
        print("✅ PASSED: Caption includes regional language as expected.")
        
    def test_no_regional_language_for_general_prompt(self):
        """Test that caption is ONLY in English when no regional cue is provided."""
        print("\nRunning: test_no_regional_language_for_general_prompt...")
        image_prompt, caption = generate_advertisement(
            self.policies_data, self.dashboard_data, self.leads_and_news_general, 'medium', 'Facebook'
        )
        print(f"\n--- [OUTPUT] General Image Prompt ---\n{image_prompt}")
        print(f"\n--- [OUTPUT] General (English Only) Caption ---\n{caption}\n")

        # Check for absence of common non-English script characters
        non_english_chars = ["मुं", "செ", "ன்", "கு"] 
        contains_non_english = any(char in caption for char in non_english_chars)
        self.assertFalse(contains_non_english, "Caption should not contain regional script for a general prompt.")
        print("✅ PASSED: Caption is correctly in English only.")

    def test_image_prompt_length(self):
        """Test if the generated image prompt is within a reasonable word count."""
        print("\nRunning: test_image_prompt_length...")
        image_prompt, _ = generate_advertisement(
            self.policies_data, self.dashboard_data, self.leads_and_news_general, 'medium', 'General'
        )
        word_count = len(image_prompt.split())
        print(f"\n--- [OUTPUT] Image Prompt for length check ---\n{image_prompt} (Word Count: {word_count})\n")
        self.assertLessEqual(word_count, 30, "Image prompt should be concise (ideally under 25 words, allowing some leeway).")
        print("✅ PASSED: Image prompt has a reasonable length.")

    def test_platform_customization(self):
        """Test if ads and image prompts are customized for different platforms."""
        print("\nRunning: test_platform_customization...")
        
        li_img_prompt, li_caption = generate_advertisement(
            self.policies_data, self.dashboard_data, self.leads_and_news_general, 'medium', 'LinkedIn'
        )
        ig_img_prompt, ig_caption = generate_advertisement(
            self.policies_data, self.dashboard_data, self.leads_and_news_general, 'medium', 'Instagram'
        )
        
        print(f"\n--- [OUTPUT] LinkedIn ---\nImage Prompt: {li_img_prompt}\nCaption: {li_caption}\n")
        print(f"\n--- [OUTPUT] Instagram ---\nImage Prompt: {ig_img_prompt}\nCaption: {ig_caption}\n")

        self.assertNotEqual(li_caption.strip().lower(), ig_caption.strip().lower(), "Captions for LinkedIn and Instagram should not be identical.")
        self.assertIn("#", ig_caption, "Instagram caption should contain hashtags.")
        self.assertNotIn("#", li_caption, "LinkedIn caption should not contain hashtags.")
        print("✅ PASSED: Ads are distinct and contain platform-specific elements.")

    def test_generation_gallery_for_all_scenarios(self):
        """Generates an ad for every platform and length combination for visual review."""
        print("\nRunning: test_generation_gallery_for_all_scenarios...")
        
        platforms = ["Facebook", "Instagram", "LinkedIn", "X", "General"]
        lengths = ["short", "medium"]
        
        for platform in platforms:
            for length in lengths:
                print(f"\n--- [GALLERY OUTPUT] Platform: {platform}, Length: {length} ---")
                image_prompt, caption = generate_advertisement(
                    self.policies_data, self.dashboard_data, self.leads_and_news_general, length, platform
                )
                print(f"🖼️  IMAGE PROMPT: {image_prompt}")
                print(f"✍️  CAPTION:\n{caption}")
                print("-" * 50)
        
        print("\n✅ COMPLETED: Generation gallery finished.")

if __name__ == '__main__':
    unittest.main()

