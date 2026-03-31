
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import uuid
import logging
import hashlib
import random
import json
from sqlalchemy import inspect, text

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///edugate.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Models
class Student(db.Model):
    id = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(50))

class College(db.Model):
    id = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    state = db.Column(db.String(100))
    district = db.Column(db.String(100))
    image = db.Column(db.String(500))
    courses_json = db.Column(db.Text) # JSON string of list of objects {name, fee}

class Application(db.Model):
    id = db.Column(db.String(50), primary_key=True)
    student_id = db.Column(db.String(50))
    college_id = db.Column(db.String(50))
    college_name = db.Column(db.String(200))
    course = db.Column(db.String(100))
    priority = db.Column(db.String(20))
    status = db.Column(db.String(20), default='PENDING')
    payment_status = db.Column(db.String(20), default='UNPAID')
    amount = db.Column(db.Float, default=0.0)
    date_applied = db.Column(db.String(50))
    validation_data = db.Column(db.Text)

class DocumentRecord(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.String(50), db.ForeignKey('application.id'))
    filename = db.Column(db.String(200))
    type = db.Column(db.String(50))
    file_hash = db.Column(db.String(64), unique=True)
    date_uploaded = db.Column(db.String(50))

# Robust Migration logic
def run_migrations():
    with app.app_context():
        db.create_all()

# Endpoints
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "online", "message": "EduGate Core API active"})

@app.route('/api/verify-login', methods=['POST'])
def verify_login():
    data = request.json
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if email == 'admin@campusly.com' and password == 'admin123':
        return jsonify({
            "success": True,
            "user": {"id": "admin_1", "name": "System Administrator", "email": "admin@campusly.com", "role": "ADMIN"}
        })
    
    if email == 'student@campusly.com' and password == 'student123':
        return jsonify({
            "success": True,
            "user": {"id": "student_demo", "name": "Demo Student", "email": "student@campusly.com", "role": "STUDENT"}
        })
    
    user = Student.query.filter_by(email=email, password=password).first()
    if user:
        return jsonify({
            "success": True,
            "user": {"id": user.id, "name": user.name, "email": user.email, "role": "STUDENT"}
        })

    return jsonify({"success": False, "message": "Invalid credentials provided."})

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    try:
        new_user = Student(
            id=str(uuid.uuid4()), 
            name=data.get('name'), 
            email=data.get('email').lower(), 
            password=data.get('password')
        )
        db.session.add(new_user)
        db.session.commit()
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

# College Management
@app.route('/api/colleges', methods=['GET'])
def get_colleges():
    colleges = College.query.all()
    return jsonify([{
        "id": c.id, "name": c.name, "state": c.state, "district": c.district,
        "image": c.image, "courses": json.loads(c.courses_json)
    } for c in colleges])

@app.route('/api/admin/colleges', methods=['POST'])
def add_college():
    data = request.json
    try:
        new_college = College(
            id=str(uuid.uuid4()),
            name=data['name'],
            state=data['state'],
            district=data['district'],
            image=data['image'],
            courses_json=json.dumps(data['courses'])
        )
        db.session.add(new_college)
        db.session.commit()
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/api/admin/colleges/<id>', methods=['DELETE'])
def delete_college(id):
    try:
        college = College.query.get(id)
        if college:
            db.session.delete(college)
            db.session.commit()
            return jsonify({"success": True})
        return jsonify({"success": False, "message": "Not found"}), 404
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/api/documents', methods=['POST'])
def save_documents():
    data = request.json
    user_id = data.get('userId', 'unknown')
    app_id = data.get('applicationId')
    
    try:
        student = Student.query.get(user_id)
        student_name_db = student.name if student else "Demo Student"
        is_invalid_upload = False
        for f in data['files']:
            fname = f['name'].lower()
            if not any(keyword in fname for keyword in ["marksheet", "result", "certificate", "grade"]):
                is_invalid_upload = True
                break
        if is_invalid_upload:
            return jsonify({
                "success": True,
                "validation": {
                    "ocr_status": "FAILED",
                    "error_message": "Invalid Image: The uploaded document does not appear to be a valid academic marksheet.",
                    "reports": {}
                }
            })
        for f in data['files']:
            new_doc = DocumentRecord(
                application_id=app_id, 
                filename=f['name'], 
                type=f['type'],
                file_hash=str(uuid.uuid4()),
                date_uploaded=data.get('date', '')
            )
            db.session.add(new_doc)
        
        def get_mock_report(title, year):
            m = {"Math": random.randint(90, 100), "Science": random.randint(90, 100), "English": random.randint(88, 99)}
            total = sum(m.values())
            pct = (total / 300) * 100
            return {
                "student_name": student_name_db,
                "reg_no": f"REG-{random.randint(100000, 999999)}",
                "board_name": "CBSE",
                "year": year,
                "total_marks": total,
                "percentage": f"{pct:.1f}%",
                "subject_breakdown": m
            }
        validation_report = {
            "ocr_status": "SUCCESS",
            "reports": {
                "10th Mark Sheet": get_mock_report("10th Std", "2022"),
                "12th Mark Sheet": get_mock_report("12th Std", "2024")
            }
        }
        app_record = Application.query.get(app_id)
        if app_record:
            app_record.validation_data = json.dumps(validation_report)
        db.session.commit()
        return jsonify({"success": True, "validation": validation_report})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/api/apply', methods=['POST'])
def apply():
    data = request.json
    try:
        new_app = Application(
            id=data['id'],
            student_id=data['userId'],
            college_id=data['collegeId'],
            college_name=data['collegeName'],
            course=data['course'],
            priority=data.get('priority', '1'),
            status='PENDING',
            payment_status='UNPAID',
            amount=data.get('amount', 5000),
            date_applied=data['date']
        )
        db.session.add(new_app)
        db.session.commit()
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/api/applications', methods=['GET'])
def get_apps():
    user_id = request.args.get('userId')
    try:
        query = Application.query
        if user_id: query = query.filter_by(student_id=user_id)
        apps = query.order_by(Application.date_applied.desc()).all()
        return jsonify([{
            "id": a.id, "userId": a.student_id, "collegeName": a.college_name,
            "course": a.course, "priority": a.priority, "status": a.status, "paymentStatus": a.payment_status,
            "amount": a.amount, "date": a.date_applied, "validation_data": a.validation_data
        } for a in apps])
    except Exception as e:
        return jsonify([])

@app.route('/api/admin/applications', methods=['GET'])
def get_admin_apps():
    try:
        results = db.session.query(Application, Student).outerjoin(Student, Application.student_id == Student.id).all()
        output = []
        for app_rec, stu_rec in results:
            docs = DocumentRecord.query.filter_by(application_id=app_rec.id).all()
            output.append({
                "id": app_rec.id,
                "userName": stu_rec.name if stu_rec else "Demo Student",
                "collegeName": app_rec.college_name,
                "course": app_rec.course,
                "priority": app_rec.priority,
                "status": app_rec.status,
                "paymentStatus": app_rec.payment_status,
                "amount": app_rec.amount,
                "date": app_rec.date_applied,
                "documents": [{"filename": d.filename, "type": d.type} for d in docs],
                "validation_data": app_rec.validation_data
            })
        return jsonify(output)
    except Exception as e:
        return jsonify([])

@app.route('/api/payment', methods=['POST'])
def process_payment():
    data = request.json
    try:
        app_record = Application.query.get(data['applicationId'])
        if app_record:
            app_record.payment_status = 'PAID'
            db.session.commit()
            return jsonify({"success": True})
        return jsonify({"success": False}), 404
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/api/application/<app_id>', methods=['PUT'])
def update_app(app_id):
    data = request.json
    try:
        app_record = Application.query.get(app_id)
        if app_record:
            if 'status' in data: app_record.status = data['status']
            db.session.commit()
            return jsonify({"success": True})
        return jsonify({"success": False}), 404
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

if __name__ == '__main__':
    run_migrations()
    app.run(host='0.0.0.0', port=5000, debug=True)
