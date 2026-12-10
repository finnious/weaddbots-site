const JSON_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

export function preflight() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

/**
 * Port of functions/api/submit.js (GHL v2 upsert).
 * Field names and tags are whatever the page sends. This does not rewrite tag case.
 * companyName is still not forwarded. The live Pages function dropped it too.
 */
export async function submit(request, env) {
  try {
    const data = await request.json();

    if (!data.first_name || !data.email) {
      return json({ success: false, error: 'Missing required fields' }, 400);
    }

    const ghlBody = {
      locationId: env.GHL_LOCATION_ID,
      firstName: data.first_name,
      lastName: data.last_name || '',
      email: data.email,
      tags: data.tags || [],
      source: data.source || 'Website',
    };

    if (data.phone && data.phone.trim() !== '') {
      ghlBody.phone = data.phone.trim();
    }

    if (data.customFields && data.customFields.length > 0) {
      ghlBody.customFields = data.customFields.map((field) => ({
        id: field.id,
        field_value: field.field_value || '',
      }));
    }

    const ghlResponse = await fetch('https://services.leadconnectorhq.com/contacts/upsert', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GHL_API_KEY}`,
        'Content-Type': 'application/json',
        Version: '2021-07-28',
      },
      body: JSON.stringify(ghlBody),
    });

    if (!ghlResponse.ok) {
      const error = await ghlResponse.text();
      console.error('GHL Error:', error);
      return json({ success: false, error: 'Failed to submit to CRM' }, 500);
    }

    const result = await ghlResponse.json();
    return json({ success: true, contactId: result.contact?.id });
  } catch (error) {
    console.error('Function error:', error);
    return json({ success: false, error: 'Server error' }, 500);
  }
}

/** Port of functions/api/unsubscribe.js. Adds WAB-Unsubscribed. */
export async function unsubscribe(request, env) {
  try {
    const data = await request.json();

    if (!data.email) {
      return json({ success: false, error: 'Missing email' }, 400);
    }

    const searchUrl = `https://services.leadconnectorhq.com/contacts/search/duplicate?locationId=${env.GHL_LOCATION_ID}&email=${encodeURIComponent(data.email)}`;
    const searchResponse = await fetch(searchUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${env.GHL_API_KEY}`,
        Version: '2021-07-28',
      },
    });

    if (!searchResponse.ok) {
      console.error('GHL search error:', await searchResponse.text());
      return json({ success: false, error: 'Could not find contact' }, 500);
    }

    const searchResult = await searchResponse.json();
    const contact = searchResult.contact;

    if (!contact || !contact.id) {
      return json({ success: true, message: 'Unsubscribed' });
    }

    const tagsToRemove = ['WAB-Newsletter', 'WAB-Meetup-Attendee'];
    const removeResponse = await fetch(`https://services.leadconnectorhq.com/contacts/${contact.id}/tags`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${env.GHL_API_KEY}`,
        'Content-Type': 'application/json',
        Version: '2021-07-28',
      },
      body: JSON.stringify({ tags: tagsToRemove }),
    });

    if (!removeResponse.ok) {
      console.error('GHL tag remove error:', await removeResponse.text());
    }

    const addResponse = await fetch(`https://services.leadconnectorhq.com/contacts/${contact.id}/tags`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GHL_API_KEY}`,
        'Content-Type': 'application/json',
        Version: '2021-07-28',
      },
      body: JSON.stringify({ tags: ['WAB-Unsubscribed'] }),
    });

    if (!addResponse.ok) {
      console.error('GHL tag add error:', await addResponse.text());
    }

    return json({ success: true, message: 'Unsubscribed' });
  } catch (error) {
    console.error('Unsubscribe error:', error);
    return json({ success: false, error: 'Server error' }, 500);
  }
}
