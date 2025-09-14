#!/usr/bin/env python3

import sys
import json
import os
from pathlib import Path

# Add the parent directory to the path to import our modules
parent_dir = Path(__file__).parent.parent.absolute()
sys.path.append(str(parent_dir))

from ad_generator import generate_advertisement, ad_image
from crm import update_note, generate_followup

def handle_generate_ad():
    """Handle ad generation request"""
    try:
        input_data = json.loads(sys.stdin.read())
        
        policies_data = input_data.get('policies_data', {})
        dashboard_data = input_data.get('dashboard_data', {})
        leads_and_news = input_data.get('leads_and_news', {})
        ad_length = input_data.get('ad_length', 'medium')
        platform = input_data.get('platform', 'Facebook')
        
        image_prompt, ad_caption = generate_advertisement(
            policies_data, dashboard_data, leads_and_news, ad_length, platform
        )
        
        result = {
            'success': True,
            'image_prompt': image_prompt,
            'ad_caption': ad_caption
        }
        
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'success': False,
            'error': str(e)
        }
        print(json.dumps(error_result))

def handle_generate_image():
    """Handle image generation request"""
    try:
        input_data = json.loads(sys.stdin.read())
        prompt = input_data.get('prompt', '')
        
        image_data, status = ad_image(prompt)
        
        result = {
            'success': True,
            'image_data': str(image_data),  # Convert PIL image to string for now
            'status': status
        }
        
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'success': False,
            'error': str(e)
        }
        print(json.dumps(error_result))

def handle_update_note():
    """Handle customer note analysis"""
    try:
        input_data = json.loads(sys.stdin.read())
        
        customer_details = input_data.get('customer_details', {})
        convo_history = input_data.get('convo_history', [])
        new_note = input_data.get('new_note', '')
        
        status, followup_date, focus = update_note(customer_details, convo_history, new_note)
        
        result = {
            'success': True,
            'customer_status': status,
            'next_followup_date': followup_date,
            'followup_focus': focus
        }
        
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'success': False,
            'error': str(e)
        }
        print(json.dumps(error_result))

def handle_generate_followup():
    """Handle follow-up message generation"""
    try:
        input_data = json.loads(sys.stdin.read())
        
        customer_details = input_data.get('customer_details', {})
        convo_history = input_data.get('convo_history', [])
        followup_focus = input_data.get('followup_focus', '')
        contact_platform = input_data.get('contact_platform', 'General')
        additional_content = input_data.get('additional_content', '')
        
        message = generate_followup(
            customer_details, convo_history, followup_focus, 
            contact_platform, additional_content
        )
        
        result = {
            'success': True,
            'message': message
        }
        
        print(json.dumps(result))
        
    except Exception as e:
        error_result = {
            'success': False,
            'error': str(e)
        }
        print(json.dumps(error_result))

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({'success': False, 'error': 'No action specified'}))
        sys.exit(1)
    
    action = sys.argv[1]
    
    if action == 'generate_ad':
        handle_generate_ad()
    elif action == 'generate_image':
        handle_generate_image()
    elif action == 'update_note':
        handle_update_note()
    elif action == 'generate_followup':
        handle_generate_followup()
    else:
        print(json.dumps({'success': False, 'error': f'Unknown action: {action}'}))
