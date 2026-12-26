FROM python:3.12-slim
ENV OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 HOME=/tmp
RUN pip install --no-cache-dir numpy==2.2.6 scikit-learn==1.6.1
COPY execute.py /opt/execute.py
USER 65534:65534
WORKDIR /tmp
ENTRYPOINT ["python", "-I", "-B", "-u", "/opt/execute.py"]
