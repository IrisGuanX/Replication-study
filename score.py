"""Usage: python score.py raw.csv analysis.csv"""
import csv
import sys

def score(rows):
    vision = {r['session_id']: r for r in rows if r['task'] == 'vision'}
    for row in rows:
        if row['task'] == 'vision' or row['phase'] == 'practice':
            continue
        report = vision[row['session_id']]
        for key in ('color_deficiency', 'corrected_vision'):
            row[key] = report[key]
        if row['task'] == 'reconstruction':
            row['correct'] = str(row['stimulus'].split() == row['response_raw'].split()).lower()
        yield row

if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf-8-sig', newline='') as f:
        data = csv.DictReader(f)
        fields = data.fieldnames
        rows = list(data)
    with open(sys.argv[2], 'x', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(score(rows))
