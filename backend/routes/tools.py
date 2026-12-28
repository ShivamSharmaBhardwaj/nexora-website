"""Daily limit for the free tools. The files themselves are processed in the visitor's browser."""
from flask import Blueprint, jsonify

import config
from db import get_db
from security import body, current_user, india_today, is_premium, visitor_key

bp = Blueprint('tools', __name__, url_prefix='/api/tools')


@bp.post('/use')
def use():
    tool, user = body().get('tool'), current_user()
    if not isinstance(tool, str) or tool not in config.TOOLS:
        return jsonify(message='Unknown tool.'), 400
    who = f"user:{user['id']}" if user else visitor_key()
    day, premium, limit = india_today(), is_premium(user), config.FREE_DAILY_LIMIT
    with get_db() as db:
        db.execute("DELETE FROM tool_usage WHERE day < date('now','-60 days')")
        row = db.execute('SELECT count FROM tool_usage WHERE who=? AND tool=? AND day=?', (who, tool, day)).fetchone()
        used = row['count'] if row else 0
        if not premium and used >= limit:
            return jsonify(message=f'You have used this tool {limit} times today, the free limit. '
                                   'It resets at midnight, or go Premium for unlimited use.', limit_reached=True), 429
        db.execute('''INSERT INTO tool_usage VALUES (?,?,?,1)
                      ON CONFLICT(who, tool, day) DO UPDATE SET count=count+1''', (who, tool, day))
    return jsonify(premium=premium, remaining=None if premium else limit - used - 1)
