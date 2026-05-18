import 'package:dio/dio.dart';

import '../constants/app_config.dart';
import '../errors/exceptions.dart';

/// Thin Dio wrapper. Every backend response uses the envelope
/// `{ "data": ... }` on success or `{ "error": "..." }` on failure;
/// [unwrap] returns the `data` payload or throws a [ServerException].
class ApiClient {
  ApiClient([Dio? dio])
      : _dio = dio ??
            Dio(
              BaseOptions(
                baseUrl: AppConfig.apiBaseUrl,
                connectTimeout: AppConfig.apiTimeout,
                receiveTimeout: AppConfig.apiTimeout,
                contentType: 'application/json',
              ),
            );

  final Dio _dio;

  Future<dynamic> getJson(
    String path, {
    Map<String, dynamic>? query,
  }) async {
    return _send(() => _dio.get(path, queryParameters: query));
  }

  Future<dynamic> postJson(String path, Object body) async {
    return _send(() => _dio.post(path, data: body));
  }

  Future<dynamic> _send(Future<Response<dynamic>> Function() run) async {
    try {
      final res = await run();
      final data = res.data;
      if (data is Map && data['error'] != null) {
        throw ServerException('${data['error']}', statusCode: res.statusCode);
      }
      return data is Map ? data['data'] : data;
    } on DioException catch (e) {
      if (e.type == DioExceptionType.connectionError ||
          e.type == DioExceptionType.connectionTimeout ||
          e.type == DioExceptionType.receiveTimeout) {
        throw NetworkException();
      }
      final body = e.response?.data;
      final msg = body is Map && body['error'] != null
          ? '${body['error']}'
          : e.message ?? 'Request failed';
      throw ServerException(msg, statusCode: e.response?.statusCode);
    }
  }
}
