from flask import Flask, request, jsonify, send_from_directory

app = Flask(__name__, static_folder='.', static_url_path='')

# ============================================================================
# ROUTE UTAMA UNTUK MENJALANKAN GAME (HTML, CSS, JS)
# ============================================================================
@app.route('/')
def serve_game():
    return send_from_directory('.', 'index.html')


# ============================================================================
# 1. DEF & 2. IF-ELSE: Evaluasi Jawaban Budaya
# ============================================================================
@app.route('/api/evaluate', methods=['POST'])
def api_evaluate():
    data = request.json or {}
    selected = data.get('selectedIndex')
    correct = data.get('correctIndex')
    hints = data.get('hints', [])

    if selected == correct:
        print(f"[PYTHON IF-ELSE] Jawaban BENAR (Index: {selected})")
        return jsonify({
            "isCorrect": True,
            "message": "Tepat sekali! Pemahaman budayamu luar biasa (+100 Poin)."
        })
    elif isinstance(selected, int) and 0 <= selected < len(hints):
        print(f"[PYTHON IF-ELSE] Jawaban SALAH (Index: {selected})")
        return jsonify({
            "isCorrect": False,
            "message": f"Belum tepat. Petunjuk Tetua: {hints[selected]}"
        })
    else:
        return jsonify({
            "isCorrect": False,
            "message": "Pilihan tidak valid."
        })


# ============================================================================
# 3. FOR LOOP: Audit Progres Koleksi Artefak
# ============================================================================
@app.route('/api/audit', methods=['POST'])
def api_audit():
    data = request.json or {}
    rooms = data.get('rooms', [])
    completed_ids = set(data.get('completedIds', []))

    completed_count = 0
    total_value = 0

    for room in rooms:
        if room.get('id') in completed_ids:
            completed_count += 1
            total_value += room.get('artifact', {}).get('value', 0)

    percentage = round((completed_count / len(rooms)) * 100) if rooms else 0
    print(f"[PYTHON FOR LOOP] Audit Progres: {completed_count}/{len(rooms)} ({percentage}%) | Nilai: {total_value}")
    return jsonify({
        "completedCount": completed_count,
        "percentage": percentage,
        "totalValue": total_value
    })


# ============================================================================
# 4. GREEDY ALGORITHM: Optimasi Festival Kuliner Berbatas Waktu
# ============================================================================
@app.route('/api/greedy', methods=['POST'])
def api_greedy():
    data = request.json or {}
    items = data.get('items', [])
    time_limit = data.get('timeLimit', 70)

    sorted_items = sorted(items, key=lambda x: x['points'] / x['timeCost'], reverse=True)
    remaining_time = time_limit
    total_points = 0
    chosen = []

    for item in sorted_items:
        if item['timeCost'] <= remaining_time:
            chosen.append(item['name'])
            remaining_time -= item['timeCost']
            total_points += item['points']

    print(f"[PYTHON GREEDY] Kuliner Optimal: {chosen} -> Total {total_points} Poin (Sisa {remaining_time} mnt)")
    return jsonify({
        "chosen": chosen,
        "totalPoints": total_points,
        "remainingTime": remaining_time
    })


# ============================================================================
# 5. REKURSIF: Penguraian Petunjuk Arsitektur & Segel Leluhur Berlapis
# ============================================================================
def resolve_clue_recursive(node, depth=1):
    if not node.get('nextLayer'):
        return {
            "depth": depth,
            "complete": True,
            "secret": node.get('secretText')
        }
    if node.get('solved'):
        return resolve_clue_recursive(node['nextLayer'], depth + 1)
    return {
        "depth": depth,
        "complete": False,
        "question": node.get('question')
    }


@app.route('/api/recursive', methods=['POST'])
def api_recursive():
    data = request.json or {}
    clue_tree = data.get('clueTree', {})
    result = resolve_clue_recursive(clue_tree)
    print(f"[PYTHON REKURSIF] Kedalaman: Depth {result['depth']} | Selesai: {result['complete']}")
    return jsonify(result)


# ============================================================================
# 6. DYNAMIC PROGRAMMING (0/1 Knapsack): Optimasi Tas Pusaka (Maks 10 kg)
# ============================================================================
@app.route('/api/knapsack', methods=['POST'])
def api_knapsack():
    data = request.json or {}
    artifacts = data.get('artifacts', [])
    max_cap = data.get('maxCapacity', 10)
    n = len(artifacts)

    dp = [[0] * (max_cap + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        wt = artifacts[i - 1]['weight']
        val = artifacts[i - 1]['value']
        for w in range(max_cap + 1):
            if wt <= w:
                dp[i][w] = max(dp[i - 1][w], val + dp[i - 1][w - wt])
            else:
                dp[i][w] = dp[i - 1][w]

    w = max_cap
    optimal_names = []
    for i in range(n, 0, -1):
        if dp[i][w] != dp[i - 1][w]:
            optimal_names.append(artifacts[i - 1]['name'])
            w -= artifacts[i - 1]['weight']

    optimal_names.reverse()
    print(f"[PYTHON DP KNAPSACK] Nilai Maksimal: {dp[n][max_cap]} | Item: {optimal_names}")
    return jsonify({
        "maxHeritageValue": dp[n][max_cap],
        "optimalItems": optimal_names
    })


if __name__ == '__main__':
    print("🚀 Server Game Jelajah Warisan Madura aktif di: http://127.0.0.1:5000")
    app.run(debug=True, port=5000)